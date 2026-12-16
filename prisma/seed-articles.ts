// Inserts sample webshop FAQ articles (fictional policies). Safe to re-run: existing slugs are left untouched.
// Run from the project root: `npx tsx prisma/seed-articles.ts`
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { ArticleStatus } from '../src/lib/server/generated/prisma/enums';
import { PrismaClient } from '../src/lib/server/generated/prisma/client';

interface Seed {
	title: string;
	category: string;
	tags: string[];
	content: string;
}

// Same rules as slugify() in src/routes/admin/+page.server.ts.
function slugify(title: string): string {
	return (
		title
			.normalize('NFKD')
			.replace(/[̀-ͯ]/g, '')
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-+|-+$/g, '')
			.slice(0, 80) || 'article'
	);
}

// Shared facts used consistently across articles: standard shipping 3-5 business days (EUR 4.99, free over EUR 50),
// express 1-2 business days (EUR 9.99), orders dispatched within 1 business day, 30-day returns, refunds in 5-7 business days.
const articles: Seed[] = [
	{
		title: 'How do I place an order?',
		category: 'Ordering',
		tags: ['order', 'checkout', 'cart'],
		content:
			'Browse the shop, open a product page and choose your size, color or quantity, then click "Add to cart". When you are ready, open your cart, click "Checkout" and enter your delivery address, shipping method and payment details. Review the summary and press "Place order". You will receive an order confirmation email within a few minutes.'
	},
	{
		title: 'Do I need an account to order?',
		category: 'Ordering',
		tags: ['account', 'guest checkout', 'order'],
		content:
			'No, you can check out as a guest using only your email address. Creating an account is free and lets you track orders, save delivery addresses, view past invoices and check out faster next time. You can create an account at the end of checkout or at any time from the "Sign up" page.'
	},
	{
		title: 'Can I change or cancel my order after placing it?',
		category: 'Ordering',
		tags: ['cancel', 'change order', 'order'],
		content:
			'You can change or cancel an order as long as it has not been dispatched, which usually happens within one business day. Contact customer support as soon as possible with your order number and tell us what you would like to change. Once an order has shipped it can no longer be cancelled, but you can return it within 30 days of delivery.'
	},
	{
		title: 'How can I check the status of my order?',
		category: 'Ordering',
		tags: ['order status', 'tracking', 'account'],
		content:
			'Log in to your account and open "My orders" to see the current status: Received, Processing, Dispatched or Delivered. Guest customers can use the "Order status" link in the confirmation email together with the order number. When the order is dispatched you also receive an email with a tracking link.'
	},
	{
		title: 'What should I do if an item is out of stock?',
		category: 'Ordering',
		tags: ['stock', 'availability', 'notification'],
		content:
			'If a product is out of stock, the product page shows a "Notify me" button. Enter your email address and we will send you a message as soon as the item is available again. We cannot reserve out-of-stock items, and restocking times differ by product. Items in your cart are not reserved until you complete the order.'
	},
	{
		title: 'How do I use a discount code or gift card?',
		category: 'Ordering',
		tags: ['discount', 'promo code', 'gift card'],
		content:
			'Enter your code in the "Discount code or gift card" field on the checkout page and click "Apply". The new total is shown immediately. Only one discount code can be used per order, but a gift card can be combined with a discount code. Gift cards are valid for three years from the date of purchase, and discount codes cannot be applied after an order has been placed.'
	},
	{
		title: 'How long does shipping take?',
		category: 'Shipping',
		tags: ['shipping', 'delivery time', 'dispatch'],
		content:
			'Orders placed on business days before 2 PM CET are dispatched within one business day. Standard shipping takes 3 to 5 business days after dispatch, and express shipping takes 1 to 2 business days. Delivery times are estimates, and may be longer during sales periods and public holidays.'
	},
	{
		title: 'How much does shipping cost, and is there free shipping?',
		category: 'Shipping',
		tags: ['shipping cost', 'free shipping', 'express'],
		content:
			'Standard shipping costs EUR 4.99 and express shipping costs EUR 9.99. Standard shipping is free for orders over EUR 50. The shipping cost for your order is shown at checkout before you pay, so there are no surprises.'
	},
	{
		title: 'Do you ship internationally?',
		category: 'Shipping',
		tags: ['international', 'shipping', 'customs'],
		content:
			'Yes, we ship to all EU countries, the United Kingdom and the United States. International delivery takes 5 to 10 business days after dispatch. Orders outside the EU may be subject to import duties or customs fees, which are paid by the recipient and are not included in the order total.'
	},
	{
		title: 'How do I track my package?',
		category: 'Shipping',
		tags: ['tracking', 'package', 'carrier'],
		content:
			'When your order is dispatched, we send you an email with a tracking number and a link to the carrier\'s tracking page. You can also find the tracking link under "My orders" in your account. Tracking information can take up to 24 hours to update after the package has been handed to the carrier.'
	},
	{
		title: 'What if my package is delayed, damaged or lost?',
		category: 'Shipping',
		tags: ['delay', 'damaged', 'lost package'],
		content:
			'If your package has not arrived within 3 business days after the estimated delivery date, contact customer support with your order number and we will investigate with the carrier. If the package arrives damaged, send us photos of the parcel and the product within 7 days of delivery. In case of a lost or damaged shipment, we will send a replacement or refund the full amount.'
	},
	{
		title: 'Which payment methods do you accept?',
		category: 'Billing',
		tags: ['payment', 'credit card', 'paypal'],
		content:
			'We accept Visa, Mastercard, American Express, PayPal, Apple Pay and Google Pay. All payments are processed through a secure, encrypted payment provider, and we never store your full card number. Bank transfers and cash on delivery are currently not available.'
	},
	{
		title: 'When will I be charged for my order?',
		category: 'Billing',
		tags: ['charge', 'payment', 'authorization'],
		content:
			'Your payment method is checked and the amount is reserved when you place the order. The money is taken when your order is dispatched. If an item is cancelled or out of stock, only the available items are charged and any reserved amount is released, which may take a few days to show on your statement.'
	},
	{
		title: 'How do I get an invoice or receipt?',
		category: 'Billing',
		tags: ['invoice', 'receipt', 'vat'],
		content:
			'An invoice is attached to your order confirmation email and is also available as a PDF under "My orders" in your account. If you need the invoice issued to a company name or with a VAT number, enter these details in the billing address at checkout. Invoices cannot be changed after the order has been dispatched, so please check the details before paying.'
	},
	{
		title: 'Why was my payment declined?',
		category: 'Billing',
		tags: ['declined', 'payment failed', 'card'],
		content:
			'A payment can be declined if the card details were entered incorrectly, the card has expired, there are not enough funds, or your bank blocked the transaction for security reasons. Check the details and try again, or use another payment method. If the problem continues, contact your bank, because we do not see the reason for a decline.'
	},
	{
		title: 'What is your return policy?',
		category: 'Returns',
		tags: ['return', 'policy', '30 days'],
		content:
			'You can return most items within 30 days of delivery for a refund, as long as they are unused, in their original packaging and have the tags attached. To start a return, open "My orders", choose the item and click "Return item" to get a return label. Return shipping costs EUR 4.99, which is deducted from the refund, unless the item is faulty or we sent the wrong product. Gift cards and personalized products cannot be returned.'
	},
	{
		title: 'How long do refunds take?',
		category: 'Returns',
		tags: ['refund', 'returns', 'payment'],
		content:
			'We process your refund within 5 to 7 business days after your return arrives at our warehouse. The money goes back to the original payment method, and your bank may need another 3 to 5 business days to show it. You will receive an email when the refund has been issued.'
	},
	{
		title: 'How do I exchange an item for a different size or color?',
		category: 'Returns',
		tags: ['exchange', 'size', 'return'],
		content:
			'We do not process direct exchanges. The fastest way is to return the original item within 30 days and place a new order for the size or color you want. If you order the replacement first, you are sure to get it before it sells out. Your refund is issued as soon as the returned item reaches us.'
	},
	{
		title: 'How do I reset my password or update my account details?',
		category: 'Account',
		tags: ['password', 'account', 'profile'],
		content:
			'To reset your password, click "Log in", choose "Forgot password" and enter your email address. We will send you a reset link that is valid for one hour. To change your name, email address, phone number or delivery addresses, log in and open "My account". For security reasons, changing your email address requires confirmation of the new address.'
	},
	{
		title: 'How can I contact customer support, and what are your opening hours?',
		category: 'Contact',
		tags: ['contact', 'support', 'opening hours'],
		content:
			'You can reach customer support by email at support@example.com, or through the live chat on our website. Our team is available Monday to Friday from 9:00 to 17:00 CET, excluding public holidays. We reply to emails within one business day. Please include your order number so we can help you faster.'
	}
];

const db = new PrismaClient({
	adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL })
});

try {
	let created = 0;
	for (const article of articles) {
		const slug = slugify(article.title);
		const existing = await db.article.findUnique({ where: { slug }, select: { id: true } });
		if (existing) continue;
		await db.article.create({
			data: { ...article, slug, status: ArticleStatus.PUBLISHED }
		});
		created++;
	}
	console.log(`${created} created, ${articles.length - created} already present`);
} finally {
	await db.$disconnect();
}
