import "dotenv/config";
import crypto from "node:crypto";
import fs from "node:fs";
import { hashPassword } from "better-auth/crypto";
import { Jimp, loadFont, rgbaToInt } from "jimp";
import { SANS_12_BLACK, SANS_14_BLACK, SANS_16_BLACK, SANS_16_WHITE, SANS_32_WHITE } from "jimp/fonts";
import {
  CategoryType,
  Currency,
  FinancialAccountType,
  MoneyType,
  PartyType,
  ThemeMode,
  UserRole,
  UserStatus,
} from "@/lib/generated/prisma/enums";
import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma/prisma";
import { ensureDir, getAbsolutePath } from "@/lib/file-operations";

const SEED_PASSWORD = "Admin@123";
const INVOICE_DIR = "invoice/transaction";

const PARTY_COLORS: Record<PartyType, { color: string; textColor: string }> = {
  [PartyType.CUSTOMER]: { color: "#dbeafe", textColor: "#1d4ed8" },
  [PartyType.SUPPLIER]: { color: "#fef3c7", textColor: "#b45309" },
  [PartyType.EMPLOYEE]: { color: "#dcfce7", textColor: "#15803d" },
  [PartyType.OTHER]: { color: "#ede9fe", textColor: "#6d28d9" },
};

interface SeedInvoiceSpec {
  invoiceNo: string;
  title: string;
  format: "png" | "jpg";
  accentHex: [number, number, number];
  statusLabel: string;
}

interface SeedPartySpec {
  key: string;
  name: string;
  contactNo: string;
  type: PartyType;
  isDelete?: boolean;
  isActive?: boolean;
}

interface SeedTxSpec {
  id: string;
  from: string; // Account key: "cash" | "income" | "expense" | "adjustment" | extra account key | party key
  to: string;
  amount: number;
  daysAgo: number;
  hour?: number;
  minute?: number;
  description: string;
  partyKey?: string;
  isDelete?: boolean;
  invoice?: SeedInvoiceSpec;
}

interface SeedBusinessSpec {
  id: string;
  name: string;
  extraMoneyAccounts?: Array<{
    key: string;
    name: string;
    moneyType: MoneyType;
    isDelete?: boolean;
  }>;
  parties: SeedPartySpec[];
  transactions: SeedTxSpec[];
}

interface SeedUserSpec {
  id: string;
  name: string;
  email: string;
  username: string;
  role: UserRole;
  status: UserStatus;
  contactNo: string;
  occupation: string;
  address: string;
  business: SeedBusinessSpec;
}

interface CachedFonts {
  titleWhite: Awaited<ReturnType<typeof loadFont>>;
  subWhite: Awaited<ReturnType<typeof loadFont>>;
  bodyBold: Awaited<ReturnType<typeof loadFont>>;
  body: Awaited<ReturnType<typeof loadFont>>;
  small: Awaited<ReturnType<typeof loadFont>>;
}

let cachedFontsPromise: Promise<CachedFonts> | null = null;

function getFonts(): Promise<CachedFonts> {
  if (!cachedFontsPromise) {
    cachedFontsPromise = (async () => {
      const [titleWhite, subWhite, bodyBold, body, small] = await Promise.all([
        loadFont(SANS_32_WHITE),
        loadFont(SANS_16_WHITE),
        loadFont(SANS_16_BLACK),
        loadFont(SANS_14_BLACK),
        loadFont(SANS_12_BLACK),
      ]);
      return { titleWhite, subWhite, bodyBold, body, small };
    })();
  }
  return cachedFontsPromise;
}

function daysAgoDate(days: number, hour = 10, minute = 30): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d;
}

function formatShortDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function formatMoney(amount: number): string {
  return `INR ${amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function fillRect(
  image: InstanceType<typeof Jimp>,
  x: number,
  y: number,
  width: number,
  height: number,
  color: number
): void {
  const maxX = Math.min(image.bitmap.width, x + width);
  const maxY = Math.min(image.bitmap.height, y + height);
  for (let py = Math.max(0, y); py < maxY; py++) {
    for (let px = Math.max(0, x); px < maxX; px++) {
      image.setPixelColor(color, px, py);
    }
  }
}

async function generateInvoiceFile(params: {
  businessName: string;
  partyLabel: string;
  description: string;
  amount: number;
  date: Date;
  spec: SeedInvoiceSpec;
}): Promise<{
  fileName: string;
  fileSize: number;
  fileType: string;
  documentRelativePath: string;
}> {
  const { businessName, partyLabel, description, amount, date, spec } = params;
  const safeInv = spec.invoiceNo.replace(/[^a-zA-Z0-9_-]/g, "_");
  const fileName = `${safeInv}.${spec.format}`;
  const documentRelativePath = `${INVOICE_DIR}/${fileName}`;
  const absDir = getAbsolutePath(INVOICE_DIR);
  ensureDir(absDir);
  const absPath = getAbsolutePath(documentRelativePath);

  const width = 720;
  const height = 920;
  const white = rgbaToInt(255, 255, 255, 255);
  const lightBg = rgbaToInt(248, 250, 252, 255);
  const border = rgbaToInt(226, 232, 240, 255);
  const [r, g, b] = spec.accentHex;
  const accent = rgbaToInt(r, g, b, 255);
  const accentSoft = rgbaToInt(
    Math.min(255, Math.round(r * 0.15 + 255 * 0.85)),
    Math.min(255, Math.round(g * 0.15 + 255 * 0.85)),
    Math.min(255, Math.round(b * 0.15 + 255 * 0.85)),
    255
  );
  const badgeGreen = rgbaToInt(22, 163, 74, 255);

  const image = new Jimp({ width, height, color: white });
  const fonts = await getFonts();

  // Outer border & header band
  fillRect(image, 0, 0, width, 160, accent);
  fillRect(image, 24, 24, width - 48, 2, rgbaToInt(255, 255, 255, 60));
  image.print({ font: fonts.titleWhite, x: 40, y: 40, text: "TAX INVOICE" });
  image.print({ font: fonts.subWhite, x: 40, y: 92, text: businessName.slice(0, 42) });
  image.print({ font: fonts.subWhite, x: 40, y: 120, text: `Invoice No: ${spec.invoiceNo}` });
  image.print({ font: fonts.subWhite, x: 470, y: 120, text: `Date: ${formatShortDate(date)}` });

  // Details card
  fillRect(image, 40, 195, width - 80, 130, lightBg);
  fillRect(image, 40, 195, width - 80, 2, border);
  fillRect(image, 40, 323, width - 80, 2, border);
  image.print({ font: fonts.bodyBold, x: 60, y: 215, text: "BILLED TO / REFERENCE" });
  image.print({ font: fonts.body, x: 60, y: 245, text: partyLabel.slice(0, 56) });
  image.print({ font: fonts.body, x: 60, y: 278, text: `Ref: ${spec.title.slice(0, 56)}` });

  // Line items table header
  fillRect(image, 40, 370, width - 80, 44, accentSoft);
  image.print({ font: fonts.bodyBold, x: 56, y: 382, text: "DESCRIPTION" });
  image.print({ font: fonts.bodyBold, x: 430, y: 382, text: "QTY" });
  image.print({ font: fonts.bodyBold, x: 520, y: 382, text: "AMOUNT" });

  // Primary item row (subtotal + 18% GST breakdown matching total)
  const subtotal = Math.round((amount / 1.18) * 100) / 100;
  const gst = Math.round((amount - subtotal) * 100) / 100;

  fillRect(image, 40, 414, width - 80, 72, white);
  fillRect(image, 40, 486, width - 80, 1, border);
  image.print({ font: fonts.body, x: 56, y: 430, text: description.slice(0, 40) });
  image.print({ font: fonts.small, x: 56, y: 456, text: "Sample seed transaction voucher" });
  image.print({ font: fonts.body, x: 438, y: 438, text: "1" });
  image.print({ font: fonts.body, x: 510, y: 438, text: formatMoney(subtotal) });

  // Divider row for tax
  fillRect(image, 40, 520, width - 80, 1, border);
  image.print({ font: fonts.body, x: 380, y: 542, text: "Subtotal:" });
  image.print({ font: fonts.body, x: 510, y: 542, text: formatMoney(subtotal) });
  image.print({ font: fonts.body, x: 380, y: 576, text: "GST (18%):" });
  image.print({ font: fonts.body, x: 510, y: 576, text: formatMoney(gst) });

  // Total box
  fillRect(image, 360, 618, 320, 62, accent);
  image.print({ font: fonts.subWhite, x: 380, y: 639, text: "TOTAL:" });
  image.print({ font: fonts.subWhite, x: 495, y: 639, text: formatMoney(amount) });

  // Status stamp
  fillRect(image, 56, 618, 190, 54, badgeGreen);
  image.print({ font: fonts.subWhite, x: 102, y: 636, text: spec.statusLabel });

  // Footer
  fillRect(image, 40, 790, width - 80, 2, border);
  image.print({
    font: fonts.small,
    x: 40,
    y: 814,
    text: "This is a computer-generated sample invoice created by Settlr seed-test-data.ts.",
  });
  image.print({
    font: fonts.small,
    x: 40,
    y: 840,
    text: `Document ID: ${spec.invoiceNo} | Generated for local testing only.`,
  });

  const mimeType = spec.format === "png" ? "image/png" : "image/jpeg";
  const buffer = await image.getBuffer(mimeType);
  fs.writeFileSync(absPath, buffer);

  return {
    fileName,
    fileSize: buffer.length,
    fileType: mimeType,
    documentRelativePath,
  };
}

async function ensureCredentialAccount(userId: string, hashedPassword: string) {
  const existing = await prisma.account.findFirst({
    where: { userId, providerId: "credential" },
  });
  if (!existing) {
    await prisma.account.create({
      data: {
        id: crypto.randomUUID().replace(/-/g, ""),
        accountId: userId,
        providerId: "credential",
        userId,
        password: hashedPassword,
      },
    });
  }
}

async function ensureUserSettings(userId: string) {
  await prisma.userSettings.upsert({
    where: { userId },
    update: {},
    create: {
      userId,
      currency: Currency.INR,
      locale: "en-IN",
      dateFormat: "dd MMM, yyyy",
      timeFormat: "hh:mm a",
      language: "en",
      theme: ThemeMode.LIGHT,
      debug: false,
    },
  });
}

async function ensureUser(spec: Omit<SeedUserSpec, "business">, hashedPassword: string) {
  let user = await prisma.user.findUnique({ where: { email: spec.email } });
  if (!user) {
    // Check if contactNo/username already taken to avoid unique violations on partial DBs
    const phoneConflict = await prisma.user.findUnique({ where: { contactNo: spec.contactNo } });
    const usernameConflict = await prisma.user.findUnique({ where: { username: spec.username } });
    user = await prisma.user.create({
      data: {
        id: spec.id,
        name: spec.name,
        email: spec.email,
        emailVerified: true,
        role: spec.role,
        status: spec.status,
        contactNo: phoneConflict ? null : spec.contactNo,
        username: usernameConflict ? null : spec.username,
        displayUsername: usernameConflict ? null : spec.username,
        occupation: spec.occupation,
        address: spec.address,
      },
    });
    console.log(`Created user [${spec.role}]: ${user.email} (${user.id})`);
  } else {
    console.log(`Using existing user [${user.role}]: ${user.email} (${user.id})`);
  }

  await ensureCredentialAccount(user.id, hashedPassword);
  await ensureUserSettings(user.id);
  return user;
}

async function ensureFinancialAccount(params: {
  businessId: string;
  name: string;
  type: FinancialAccountType;
  moneyType?: MoneyType;
  partyType?: PartyType;
  categoryType?: CategoryType;
  partyId?: string;
  isSystem?: boolean;
  isActive?: boolean;
  isDelete?: boolean;
}) {
  const existing = await prisma.financialAccount.findUnique({
    where: {
      businessId_name: {
        businessId: params.businessId,
        name: params.name,
      },
    },
  });
  if (existing) return existing;

  return prisma.financialAccount.create({
    data: {
      businessId: params.businessId,
      name: params.name,
      type: params.type,
      moneyType: params.moneyType,
      partyType: params.partyType,
      categoryType: params.categoryType,
      partyId: params.partyId,
      isSystem: params.isSystem ?? false,
      isActive: params.isActive ?? true,
      isDelete: params.isDelete ?? false,
    },
  });
}

async function seedBusiness(ownerId: string, spec: SeedBusinessSpec) {
  let business = await prisma.business.findUnique({ where: { id: spec.id } });
  if (!business) {
    business = await prisma.business.create({
      data: {
        id: spec.id,
        name: spec.name,
        ownerId,
      },
    });
    console.log(`Created business: ${business.name} (${business.id})`);
  } else {
    console.log(`Using existing business: ${business.name} (${business.id})`);
  }

  const cashAcc = await ensureFinancialAccount({
    businessId: business.id,
    name: "Cash",
    type: FinancialAccountType.MONEY,
    moneyType: MoneyType.CASH,
    isSystem: true,
  });
  const incomeAcc = await ensureFinancialAccount({
    businessId: business.id,
    name: "Income",
    type: FinancialAccountType.CATEGORY,
    categoryType: CategoryType.INCOME,
    isSystem: true,
  });
  const expenseAcc = await ensureFinancialAccount({
    businessId: business.id,
    name: "Expense",
    type: FinancialAccountType.CATEGORY,
    categoryType: CategoryType.EXPENSE,
    isSystem: true,
  });
  const adjustmentAcc = await ensureFinancialAccount({
    businessId: business.id,
    name: "Adjustment",
    type: FinancialAccountType.CATEGORY,
    categoryType: CategoryType.ADJUSTMENT,
    isSystem: true,
  });

  if (!business.defAccId || !business.defIncomeAccId || !business.defExpenseAccId) {
    business = await prisma.business.update({
      where: { id: business.id },
      data: {
        defAccId: business.defAccId ?? cashAcc.id,
        defIncomeAccId: business.defIncomeAccId ?? incomeAcc.id,
        defExpenseAccId: business.defExpenseAccId ?? expenseAcc.id,
      },
    });
  }

  const accountIdMap = new Map<string, string>([
    ["cash", cashAcc.id],
    ["income", incomeAcc.id],
    ["expense", expenseAcc.id],
    ["adjustment", adjustmentAcc.id],
  ]);

  for (const extra of spec.extraMoneyAccounts ?? []) {
    const acc = await ensureFinancialAccount({
      businessId: business.id,
      name: extra.name,
      type: FinancialAccountType.MONEY,
      moneyType: extra.moneyType,
      isDelete: extra.isDelete ?? false,
    });
    accountIdMap.set(extra.key, acc.id);
  }

  const partyMap = new Map<string, { id: string; name: string; accountId: string }>();
  let partiesCreated = 0;
  let softDeletedParties = 0;

  for (const pSpec of spec.parties) {
    const existingParty = await prisma.party.findUnique({
      where: {
        businessId_name: {
          businessId: business.id,
          name: pSpec.name,
        },
      },
    });
    const palette = PARTY_COLORS[pSpec.type];
    const party =
      existingParty ??
      (await prisma.party.create({
        data: {
          businessId: business.id,
          name: pSpec.name,
          contactNo: pSpec.contactNo,
          color: palette.color,
          textColor: palette.textColor,
          isActive: pSpec.isActive ?? true,
          isDelete: pSpec.isDelete ?? false,
        },
      }));
    if (!existingParty) partiesCreated++;
    if (party.isDelete) softDeletedParties++;

    const partyAccount = await ensureFinancialAccount({
      businessId: business.id,
      name: `${party.name.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_Leger`,
      type: FinancialAccountType.PARTY,
      partyType: pSpec.type,
      partyId: party.id,
      isActive: pSpec.isActive ?? true,
      isDelete: pSpec.isDelete ?? false,
    });

    accountIdMap.set(pSpec.key, partyAccount.id);
    partyMap.set(pSpec.key, { id: party.id, name: party.name, accountId: partyAccount.id });
  }

  let txCreated = 0;
  let txSoftDeleted = 0;
  let invoicesGenerated = 0;

  for (const txSpec of spec.transactions) {
    const fromAccountId = accountIdMap.get(txSpec.from);
    const toAccountId = accountIdMap.get(txSpec.to);
    if (!fromAccountId || !toAccountId) {
      throw new Error(
        `Invalid account mapping in business "${spec.name}" tx "${txSpec.id}": from=${txSpec.from}, to=${txSpec.to}`
      );
    }

    const partyInfo = txSpec.partyKey ? partyMap.get(txSpec.partyKey) : undefined;
    if (txSpec.partyKey && !partyInfo) {
      throw new Error(`Invalid partyKey "${txSpec.partyKey}" in business "${spec.name}" tx "${txSpec.id}"`);
    }

    const txDate = daysAgoDate(txSpec.daysAgo, txSpec.hour ?? 11, txSpec.minute ?? 0);
    const existingTx = await prisma.transaction.findUnique({ where: { id: txSpec.id } });

    if (!existingTx) {
      await prisma.transaction.create({
        data: {
          id: txSpec.id,
          businessId: business.id,
          userId: ownerId,
          amount: new Prisma.Decimal(txSpec.amount.toFixed(2)),
          date: txDate,
          description: txSpec.description,
          fromAccountId,
          toAccountId,
          partyId: partyInfo?.id ?? null,
          isDelete: txSpec.isDelete ?? false,
        },
      });
      txCreated++;
    }
    if (txSpec.isDelete) txSoftDeleted++;

    if (txSpec.invoice) {
      const docId = `seed_doc_${txSpec.id}`;
      const existingDoc = await prisma.transactionDocument.findUnique({ where: { id: docId } });
      if (!existingDoc) {
        const fileInfo = await generateInvoiceFile({
          businessName: business.name,
          partyLabel: partyInfo?.name ?? "Direct Cash Voucher",
          description: txSpec.description,
          amount: txSpec.amount,
          date: txDate,
          spec: txSpec.invoice,
        });
        await prisma.transactionDocument.create({
          data: {
            id: docId,
            transactionId: txSpec.id,
            fileName: fileInfo.fileName,
            fileSize: fileInfo.fileSize,
            fileType: fileInfo.fileType,
            documentRelativePath: fileInfo.documentRelativePath,
          },
        });
        invoicesGenerated++;
      } else {
        // Ensure file still exists on disk if uploads/ was cleared
        const absPath = getAbsolutePath(existingDoc.documentRelativePath);
        if (!fs.existsSync(absPath)) {
          await generateInvoiceFile({
            businessName: business.name,
            partyLabel: partyInfo?.name ?? "Direct Cash Voucher",
            description: txSpec.description,
            amount: txSpec.amount,
            date: txDate,
            spec: txSpec.invoice,
          });
          invoicesGenerated++;
        }
      }
    }
  }

  return {
    business,
    partiesTotal: spec.parties.length,
    partiesCreated,
    softDeletedParties,
    transactionsTotal: spec.transactions.length,
    activeTransactions: spec.transactions.length - txSoftDeleted,
    txSoftDeleted,
    txCreated,
    invoicesGenerated,
  };
}

// ---------------------------------------------------------------------------
// Seed data definitions
// ---------------------------------------------------------------------------

const ADMIN_BUSINESS_1: SeedBusinessSpec = {
  id: "seed_biz_apex_trading",
  name: "Apex Trading Co.",
  extraMoneyAccounts: [
    { key: "bank", name: "HDFC Business Bank", moneyType: MoneyType.ONLINE },
    { key: "cheque", name: "ICICI Cheque Account", moneyType: MoneyType.CHEQUE },
    { key: "old_petty", name: "Old Petty Cash", moneyType: MoneyType.CASH, isDelete: true },
  ],
  parties: [
    { key: "cust_aarav", name: "Aarav Enterprises", contactNo: "+919820100101", type: PartyType.CUSTOMER },
    { key: "cust_meera", name: "Meera Retail Mart", contactNo: "+919820100102", type: PartyType.CUSTOMER },
    { key: "cust_kiran", name: "Kiran Distributors", contactNo: "+919820100103", type: PartyType.CUSTOMER },
    { key: "supp_bharat", name: "Bharat Steel Works", contactNo: "+919820200201", type: PartyType.SUPPLIER },
    { key: "supp_shree", name: "Shree Plastics Pvt Ltd", contactNo: "+919820200202", type: PartyType.SUPPLIER },
    { key: "supp_metro", name: "Metro Packaging Co", contactNo: "+919820200203", type: PartyType.SUPPLIER },
    { key: "emp_rajesh", name: "Rajesh Kumar", contactNo: "+919820300301", type: PartyType.EMPLOYEE },
    { key: "emp_neha", name: "Neha Verma", contactNo: "+919820300302", type: PartyType.EMPLOYEE },
    { key: "oth_patel", name: "Patel Properties", contactNo: "+919820400401", type: PartyType.OTHER },
    { key: "oth_swift", name: "Swift Logistics", contactNo: "+919820400402", type: PartyType.OTHER },
    // Soft-deleted parties
    { key: "del_legacy", name: "Legacy Traders", contactNo: "+919820990001", type: PartyType.CUSTOMER, isDelete: true },
    { key: "del_paper", name: "Old Paper Suppliers", contactNo: "+919820990002", type: PartyType.SUPPLIER, isDelete: true },
  ],
  transactions: [
    // Income -> Cash (6)
    { id: "seed_tx_b1_inc_01", from: "income", to: "cash", amount: 18500, daysAgo: 2, hour: 12, description: "Walk-in retail counter sales", invoice: { invoiceNo: "INV-1001", title: "Counter Cash Sale", format: "png", accentHex: [15, 118, 110], statusLabel: "RECEIVED" } },
    { id: "seed_tx_b1_inc_02", from: "income", to: "cash", amount: 12400, daysAgo: 6, hour: 16, description: "Daily wholesale cash billing" },
    { id: "seed_tx_b1_inc_03", from: "income", to: "cash", amount: 9650, daysAgo: 13, hour: 14, description: "Direct showroom cash sale" },
    { id: "seed_tx_b1_inc_04", from: "income", to: "cash", amount: 22000, daysAgo: 21, hour: 11, description: "Weekend exhibition cash revenue", invoice: { invoiceNo: "INV-1002", title: "Exhibition Sale", format: "jpg", accentHex: [29, 78, 216], statusLabel: "RECEIVED" } },
    { id: "seed_tx_b1_inc_05", from: "income", to: "cash", amount: 7800, daysAgo: 34, hour: 15, description: "Spare parts cash counter income" },
    { id: "seed_tx_b1_inc_06", from: "income", to: "cash", amount: 15200, daysAgo: 48, hour: 17, description: "Express delivery service fee (cash)" },

    // Cash -> Expense (6)
    { id: "seed_tx_b1_exp_01", from: "cash", to: "expense", amount: 1450, daysAgo: 1, hour: 10, description: "Office tea, coffee and staff snacks" },
    { id: "seed_tx_b1_exp_02", from: "cash", to: "expense", amount: 4850, daysAgo: 5, hour: 13, description: "Warehouse electricity bill payment", invoice: { invoiceNo: "BILL-2001", title: "Electricity Utility Bill", format: "png", accentHex: [180, 83, 9], statusLabel: "PAID" } },
    { id: "seed_tx_b1_exp_03", from: "cash", to: "expense", amount: 2300, daysAgo: 11, hour: 11, description: "Printer toner and office stationery" },
    { id: "seed_tx_b1_exp_04", from: "cash", to: "expense", amount: 3600, daysAgo: 19, hour: 16, description: "AC servicing and electrical repair" },
    { id: "seed_tx_b1_exp_05", from: "cash", to: "expense", amount: 1950, daysAgo: 29, hour: 12, description: "Local courier and postage charges" },
    { id: "seed_tx_b1_exp_06", from: "cash", to: "expense", amount: 2700, daysAgo: 42, hour: 15, description: "Janitorial and cleaning supplies" },

    // Customer transactions (10)
    { id: "seed_tx_b1_cus_01", from: "income", to: "cust_aarav", amount: 65000, daysAgo: 4, hour: 11, description: "Bulk steel fixtures order #AT-401", partyKey: "cust_aarav", invoice: { invoiceNo: "INV-1003", title: "Bulk Order #AT-401", format: "png", accentHex: [30, 58, 138], statusLabel: "BILLED" } },
    { id: "seed_tx_b1_cus_02", from: "cust_aarav", to: "bank", amount: 40000, daysAgo: 3, hour: 15, description: "Part payment via NEFT from Aarav", partyKey: "cust_aarav" },
    { id: "seed_tx_b1_cus_03", from: "cust_aarav", to: "cash", amount: 15000, daysAgo: 2, hour: 18, description: "Cash settlement received from Aarav", partyKey: "cust_aarav" },
    { id: "seed_tx_b1_cus_04", from: "income", to: "cust_meera", amount: 42500, daysAgo: 9, hour: 10, description: "Retail stock replenishment #AT-392", partyKey: "cust_meera", invoice: { invoiceNo: "INV-1004", title: "Retail Order #AT-392", format: "jpg", accentHex: [30, 58, 138], statusLabel: "BILLED" } },
    { id: "seed_tx_b1_cus_05", from: "cust_meera", to: "bank", amount: 42500, daysAgo: 7, hour: 14, description: "Full UPI/IMPS settlement by Meera", partyKey: "cust_meera" },
    { id: "seed_tx_b1_cus_06", from: "income", to: "cust_kiran", amount: 88000, daysAgo: 16, hour: 12, description: "Quarterly distributor consignment", partyKey: "cust_kiran" },
    { id: "seed_tx_b1_cus_07", from: "cust_kiran", to: "cheque", amount: 50000, daysAgo: 14, hour: 11, description: "Cheque #884120 received from Kiran", partyKey: "cust_kiran" },
    { id: "seed_tx_b1_cus_08", from: "cust_kiran", to: "cash", amount: 18000, daysAgo: 10, hour: 16, description: "Cash collection against consignment", partyKey: "cust_kiran" },
    { id: "seed_tx_b1_cus_09", from: "income", to: "cust_aarav", amount: 28000, daysAgo: 31, hour: 11, description: "Repeat hardware supply order #AT-350", partyKey: "cust_aarav" },
    { id: "seed_tx_b1_cus_10", from: "cust_aarav", to: "bank", amount: 28000, daysAgo: 26, hour: 13, description: "RTGS cleared for order #AT-350", partyKey: "cust_aarav" },

    // Supplier transactions (8)
    { id: "seed_tx_b1_sup_01", from: "supp_bharat", to: "expense", amount: 74000, daysAgo: 8, hour: 10, description: "Raw steel rods purchase PO-912", partyKey: "supp_bharat", invoice: { invoiceNo: "SUP-3001", title: "Steel Purchase PO-912", format: "png", accentHex: [146, 64, 14], statusLabel: "PURCHASE" } },
    { id: "seed_tx_b1_sup_02", from: "bank", to: "supp_bharat", amount: 45000, daysAgo: 6, hour: 15, description: "Online bank transfer to Bharat Steel", partyKey: "supp_bharat" },
    { id: "seed_tx_b1_sup_03", from: "cheque", to: "supp_bharat", amount: 20000, daysAgo: 4, hour: 13, description: "Cheque #442910 issued to Bharat Steel", partyKey: "supp_bharat" },
    { id: "seed_tx_b1_sup_04", from: "supp_shree", to: "expense", amount: 31500, daysAgo: 17, hour: 11, description: "Molded plastic containers purchase", partyKey: "supp_shree", invoice: { invoiceNo: "SUP-3002", title: "Plastics Batch Invoice", format: "jpg", accentHex: [146, 64, 14], statusLabel: "PURCHASE" } },
    { id: "seed_tx_b1_sup_05", from: "cash", to: "supp_shree", amount: 16500, daysAgo: 15, hour: 16, description: "Cash payment to Shree Plastics", partyKey: "supp_shree" },
    { id: "seed_tx_b1_sup_06", from: "bank", to: "supp_shree", amount: 15000, daysAgo: 12, hour: 12, description: "Balance NEFT to Shree Plastics", partyKey: "supp_shree" },
    { id: "seed_tx_b1_sup_07", from: "supp_metro", to: "expense", amount: 19200, daysAgo: 28, hour: 10, description: "Corrugated cartons and wrap order", partyKey: "supp_metro" },
    { id: "seed_tx_b1_sup_08", from: "cash", to: "supp_metro", amount: 12000, daysAgo: 24, hour: 14, description: "Partial cash paid to Metro Packaging", partyKey: "supp_metro" },

    // Employee transactions (6)
    { id: "seed_tx_b1_emp_01", from: "emp_rajesh", to: "expense", amount: 32000, daysAgo: 5, hour: 9, description: "Monthly salary accrual - Rajesh", partyKey: "emp_rajesh" },
    { id: "seed_tx_b1_emp_02", from: "bank", to: "emp_rajesh", amount: 27000, daysAgo: 3, hour: 11, description: "Salary bank payout - Rajesh", partyKey: "emp_rajesh", invoice: { invoiceNo: "SAL-4001", title: "Payroll Slip - Rajesh", format: "png", accentHex: [22, 101, 52], statusLabel: "PAID" } },
    { id: "seed_tx_b1_emp_03", from: "cash", to: "emp_rajesh", amount: 5000, daysAgo: 18, hour: 15, description: "Mid-month salary advance - Rajesh", partyKey: "emp_rajesh" },
    { id: "seed_tx_b1_emp_04", from: "emp_neha", to: "expense", amount: 28000, daysAgo: 5, hour: 9, description: "Monthly salary accrual - Neha", partyKey: "emp_neha" },
    { id: "seed_tx_b1_emp_05", from: "bank", to: "emp_neha", amount: 28000, daysAgo: 2, hour: 10, description: "Monthly salary transfer - Neha", partyKey: "emp_neha" },
    { id: "seed_tx_b1_emp_06", from: "cash", to: "emp_neha", amount: 2500, daysAgo: 22, hour: 17, description: "Travel reimbursement - Neha", partyKey: "emp_neha" },

    // Other party transactions (4)
    { id: "seed_tx_b1_oth_01", from: "oth_patel", to: "expense", amount: 35000, daysAgo: 10, hour: 10, description: "Warehouse monthly rent invoice", partyKey: "oth_patel" },
    { id: "seed_tx_b1_oth_02", from: "bank", to: "oth_patel", amount: 35000, daysAgo: 9, hour: 11, description: "Monthly warehouse rent transfer", partyKey: "oth_patel" },
    { id: "seed_tx_b1_oth_03", from: "oth_swift", to: "expense", amount: 11800, daysAgo: 20, hour: 13, description: "Interstate freight charges invoice", partyKey: "oth_swift" },
    { id: "seed_tx_b1_oth_04", from: "cash", to: "oth_swift", amount: 11800, daysAgo: 19, hour: 18, description: "Cash payment for freight delivery", partyKey: "oth_swift" },

    // Internal Money Transfers (2)
    { id: "seed_tx_b1_trf_01", from: "cash", to: "bank", amount: 25000, daysAgo: 12, hour: 16, description: "Cash deposited into HDFC Business Bank" },
    { id: "seed_tx_b1_trf_02", from: "bank", to: "cash", amount: 10000, daysAgo: 25, hour: 11, description: "ATM withdrawal for petty cash float" },

    // Soft-deleted party transactions (5)
    { id: "seed_tx_b1_del_p1", from: "income", to: "del_legacy", amount: 14000, daysAgo: 62, description: "Old credit sale - Legacy Traders (archived)", partyKey: "del_legacy", isDelete: true },
    { id: "seed_tx_b1_del_p2", from: "del_legacy", to: "cash", amount: 9000, daysAgo: 58, description: "Partial receipt - Legacy Traders (archived)", partyKey: "del_legacy", isDelete: true },
    { id: "seed_tx_b1_del_p3", from: "del_legacy", to: "bank", amount: 5000, daysAgo: 54, description: "Final settlement - Legacy Traders (archived)", partyKey: "del_legacy", isDelete: true },
    { id: "seed_tx_b1_del_p4", from: "del_paper", to: "expense", amount: 7200, daysAgo: 67, description: "Paper rolls purchase (deleted supplier)", partyKey: "del_paper", isDelete: true },
    { id: "seed_tx_b1_del_p5", from: "cash", to: "del_paper", amount: 7200, daysAgo: 64, description: "Cash paid to Old Paper Suppliers", partyKey: "del_paper", isDelete: true },

    // Standalone soft-deleted transactions (4)
    { id: "seed_tx_b1_del_01", from: "cash", to: "expense", amount: 890, daysAgo: 7, description: "Duplicate tea bill entry (soft deleted)", isDelete: true },
    { id: "seed_tx_b1_del_02", from: "income", to: "cash", amount: 4500, daysAgo: 15, description: "Cancelled counter sale (soft deleted)", isDelete: true },
    { id: "seed_tx_b1_del_03", from: "income", to: "cust_meera", amount: 6200, daysAgo: 23, description: "Wrongly entered order amount (soft deleted)", partyKey: "cust_meera", isDelete: true },
    { id: "seed_tx_b1_del_04", from: "cash", to: "supp_metro", amount: 3100, daysAgo: 35, description: "Reverted duplicate payout (soft deleted)", partyKey: "supp_metro", isDelete: true },
  ],
};

const ADMIN_BUSINESS_2: SeedBusinessSpec = {
  id: "seed_biz_sunrise_hardware",
  name: "Sunrise Hardware & Supply",
  extraMoneyAccounts: [
    { key: "sbi", name: "SBI Current Account", moneyType: MoneyType.ONLINE },
  ],
  parties: [
    { key: "cust_vikas", name: "Vikas Builders", contactNo: "+919820500101", type: PartyType.CUSTOMER },
    { key: "cust_green", name: "Greenfield Interiors", contactNo: "+919820500102", type: PartyType.CUSTOMER },
    { key: "supp_paints", name: "National Paints Ltd", contactNo: "+919820600201", type: PartyType.SUPPLIER },
    { key: "supp_fast", name: "Apex Fasteners", contactNo: "+919820600202", type: PartyType.SUPPLIER },
    { key: "emp_suresh", name: "Suresh Yadav", contactNo: "+919820700301", type: PartyType.EMPLOYEE },
    { key: "emp_anjali", name: "Anjali Joshi", contactNo: "+919820700302", type: PartyType.EMPLOYEE },
    { key: "oth_city", name: "City Electricians", contactNo: "+919820800401", type: PartyType.OTHER },
    // Soft-deleted party
    { key: "del_depot", name: "Closed Hardware Depot", contactNo: "+919820990101", type: PartyType.SUPPLIER, isDelete: true },
  ],
  transactions: [
    // Income -> Cash (5)
    { id: "seed_tx_b2_inc_01", from: "income", to: "cash", amount: 11200, daysAgo: 2, description: "Hardware shop cash counter sales", invoice: { invoiceNo: "SH-2001", title: "Shop Cash Sales", format: "png", accentHex: [67, 56, 202], statusLabel: "RECEIVED" } },
    { id: "seed_tx_b2_inc_02", from: "income", to: "cash", amount: 8400, daysAgo: 9, description: "Paint mixing & tinting cash fee" },
    { id: "seed_tx_b2_inc_03", from: "income", to: "cash", amount: 6900, daysAgo: 18, description: "Plumbing fittings cash sales" },
    { id: "seed_tx_b2_inc_04", from: "income", to: "cash", amount: 14500, daysAgo: 30, description: "Power tools cash rental income" },
    { id: "seed_tx_b2_inc_05", from: "income", to: "cash", amount: 5300, daysAgo: 44, description: "Key cutting & miscellaneous cash sales" },

    // Cash -> Expense (5)
    { id: "seed_tx_b2_exp_01", from: "cash", to: "expense", amount: 2150, daysAgo: 3, description: "Shop internet and broadband bill" },
    { id: "seed_tx_b2_exp_02", from: "cash", to: "expense", amount: 1800, daysAgo: 11, description: "Loading and unloading labor tips" },
    { id: "seed_tx_b2_exp_03", from: "cash", to: "expense", amount: 3400, daysAgo: 21, description: "Display rack repair and signage", invoice: { invoiceNo: "SH-EXP-01", title: "Signage Repair Bill", format: "jpg", accentHex: [185, 28, 28], statusLabel: "PAID" } },
    { id: "seed_tx_b2_exp_04", from: "cash", to: "expense", amount: 950, daysAgo: 33, description: "Water dispenser & shop refreshments" },
    { id: "seed_tx_b2_exp_05", from: "cash", to: "expense", amount: 2600, daysAgo: 49, description: "Delivery bike fuel expenses" },

    // Customer (6)
    { id: "seed_tx_b2_cus_01", from: "income", to: "cust_vikas", amount: 54000, daysAgo: 6, description: "Site material supply - Phase 2", partyKey: "cust_vikas", invoice: { invoiceNo: "SH-INV-11", title: "Site Supply Phase 2", format: "png", accentHex: [15, 118, 110], statusLabel: "BILLED" } },
    { id: "seed_tx_b2_cus_02", from: "cust_vikas", to: "sbi", amount: 35000, daysAgo: 4, description: "Bank transfer from Vikas Builders", partyKey: "cust_vikas" },
    { id: "seed_tx_b2_cus_03", from: "cust_vikas", to: "cash", amount: 9000, daysAgo: 1, description: "Cash balance from Vikas Builders", partyKey: "cust_vikas" },
    { id: "seed_tx_b2_cus_04", from: "income", to: "cust_green", amount: 29500, daysAgo: 14, description: "Interior hardware kit invoice", partyKey: "cust_green" },
    { id: "seed_tx_b2_cus_05", from: "cust_green", to: "sbi", amount: 20000, daysAgo: 12, description: "UPI payment from Greenfield Interiors", partyKey: "cust_green" },
    { id: "seed_tx_b2_cus_06", from: "cust_green", to: "cash", amount: 9500, daysAgo: 8, description: "Final cash receipt - Greenfield", partyKey: "cust_green" },

    // Supplier (5)
    { id: "seed_tx_b2_sup_01", from: "supp_paints", to: "expense", amount: 46000, daysAgo: 15, description: "Exterior emulsion paint stock", partyKey: "supp_paints", invoice: { invoiceNo: "NP-8821", title: "National Paints Stock", format: "jpg", accentHex: [146, 64, 14], statusLabel: "PURCHASE" } },
    { id: "seed_tx_b2_sup_02", from: "sbi", to: "supp_paints", amount: 30000, daysAgo: 13, description: "NEFT paid to National Paints", partyKey: "supp_paints" },
    { id: "seed_tx_b2_sup_03", from: "cash", to: "supp_paints", amount: 6000, daysAgo: 10, description: "Cash installment to National Paints", partyKey: "supp_paints" },
    { id: "seed_tx_b2_sup_04", from: "supp_fast", to: "expense", amount: 14800, daysAgo: 27, description: "Nuts, bolts & anchors restock", partyKey: "supp_fast" },
    { id: "seed_tx_b2_sup_05", from: "sbi", to: "supp_fast", amount: 14800, daysAgo: 24, description: "Full payment to Apex Fasteners", partyKey: "supp_fast" },

    // Employee (3)
    { id: "seed_tx_b2_emp_01", from: "emp_suresh", to: "expense", amount: 18500, daysAgo: 5, description: "Monthly wage accrual - Suresh", partyKey: "emp_suresh" },
    { id: "seed_tx_b2_emp_02", from: "cash", to: "emp_suresh", amount: 18500, daysAgo: 2, description: "Cash salary paid - Suresh", partyKey: "emp_suresh" },
    { id: "seed_tx_b2_emp_03", from: "sbi", to: "emp_anjali", amount: 22000, daysAgo: 4, description: "Monthly salary transfer - Anjali", partyKey: "emp_anjali" },

    // Other (2)
    { id: "seed_tx_b2_oth_01", from: "oth_city", to: "expense", amount: 6400, daysAgo: 20, description: "Showroom lighting wiring service", partyKey: "oth_city" },
    { id: "seed_tx_b2_oth_02", from: "cash", to: "oth_city", amount: 6400, daysAgo: 19, description: "Cash settled with City Electricians", partyKey: "oth_city" },

    // Soft-deleted party transactions (2)
    { id: "seed_tx_b2_del_p1", from: "del_depot", to: "expense", amount: 11000, daysAgo: 75, description: "Clearance stock from Closed Hardware Depot", partyKey: "del_depot", isDelete: true },
    { id: "seed_tx_b2_del_p2", from: "cash", to: "del_depot", amount: 11000, daysAgo: 72, description: "Paid Closed Hardware Depot before closure", partyKey: "del_depot", isDelete: true },

    // Standalone soft-deleted transactions (3)
    { id: "seed_tx_b2_del_01", from: "cash", to: "expense", amount: 1200, daysAgo: 5, description: "Reversed petty cash entry (soft deleted)", isDelete: true },
    { id: "seed_tx_b2_del_02", from: "income", to: "cash", amount: 3300, daysAgo: 17, description: "Test cash sale entry (soft deleted)", isDelete: true },
    { id: "seed_tx_b2_del_03", from: "cust_vikas", to: "cash", amount: 4500, daysAgo: 28, description: "Duplicate receipt removed (soft deleted)", partyKey: "cust_vikas", isDelete: true },
  ],
};

function buildUserBusiness(params: {
  slug: string;
  businessName: string;
  customerName: string;
  supplierName: string;
  employeeName: string;
  otherName: string;
  accentHex: [number, number, number];
  scale: number;
  basePhone: string;
}): SeedBusinessSpec {
  const { slug, businessName, customerName, supplierName, employeeName, otherName, accentHex, scale, basePhone } = params;
  return {
    id: `seed_biz_${slug}`,
    name: businessName,
    extraMoneyAccounts: [
      { key: "bank", name: "Online Bank Account", moneyType: MoneyType.ONLINE },
    ],
    parties: [
      { key: "cust", name: customerName, contactNo: `${basePhone}1`, type: PartyType.CUSTOMER },
      { key: "supp", name: supplierName, contactNo: `${basePhone}2`, type: PartyType.SUPPLIER },
      { key: "emp", name: employeeName, contactNo: `${basePhone}3`, type: PartyType.EMPLOYEE },
      { key: "oth", name: otherName, contactNo: `${basePhone}4`, type: PartyType.OTHER },
    ],
    transactions: [
      { id: `seed_tx_${slug}_01`, from: "income", to: "cash", amount: 6500 * scale, daysAgo: 3, description: "Daily walk-in cash sales" },
      { id: `seed_tx_${slug}_02`, from: "cash", to: "expense", amount: 1400 * scale, daysAgo: 5, description: "Office utilities & refreshments" },
      { id: `seed_tx_${slug}_03`, from: "income", to: "cust", amount: 18000 * scale, daysAgo: 10, description: `Order billed to ${customerName}`, partyKey: "cust", invoice: { invoiceNo: `USR-${slug.toUpperCase()}-01`, title: `Invoice for ${customerName}`, format: "png", accentHex, statusLabel: "BILLED" } },
      { id: `seed_tx_${slug}_04`, from: "cust", to: "bank", amount: 12000 * scale, daysAgo: 8, description: `Online payment from ${customerName}`, partyKey: "cust" },
      { id: `seed_tx_${slug}_05`, from: "supp", to: "expense", amount: 9500 * scale, daysAgo: 14, description: `Purchase from ${supplierName}`, partyKey: "supp" },
      { id: `seed_tx_${slug}_06`, from: "cash", to: "supp", amount: 7000 * scale, daysAgo: 12, description: `Cash payment to ${supplierName}`, partyKey: "supp" },
      { id: `seed_tx_${slug}_07`, from: "bank", to: "emp", amount: 15000 * scale, daysAgo: 6, description: `Monthly payout to ${employeeName}`, partyKey: "emp" },
      { id: `seed_tx_${slug}_08`, from: "cash", to: "oth", amount: 3200 * scale, daysAgo: 18, description: `Service charge paid to ${otherName}`, partyKey: "oth" },
      { id: `seed_tx_${slug}_del_01`, from: "cash", to: "expense", amount: 950 * scale, daysAgo: 21, description: "Duplicate voucher entry (soft deleted)", isDelete: true },
    ],
  };
}

const NON_ADMIN_USERS: SeedUserSpec[] = [
  {
    id: "seed_user_test",
    name: "Test User",
    email: "user@test.com",
    username: "testuser",
    role: UserRole.user,
    status: UserStatus.approved,
    contactNo: "1234567890",
    occupation: "Retail Store Owner",
    address: "12 MG Road, Pune",
    business: buildUserBusiness({
      slug: "testuser",
      businessName: "Test User Traders",
      customerName: "Omkar Agencies",
      supplierName: "Prime Wholesale Co",
      employeeName: "Ramesh Patil",
      otherName: "Quick Courier Hub",
      accentHex: [30, 64, 175],
      scale: 1,
      basePhone: "+9198301001",
    }),
  },
  {
    id: "seed_user_mod_priya",
    name: "Priya Sharma",
    email: "mod.priya@test.com",
    username: "priya_mod",
    role: UserRole.moderator,
    status: UserStatus.approved,
    contactNo: "+919810000002",
    occupation: "Operations Moderator",
    address: "44 Indiranagar, Bengaluru",
    business: buildUserBusiness({
      slug: "priya",
      businessName: "Priya Consulting Studio",
      customerName: "Horizon Tech Pvt Ltd",
      supplierName: "CloudPrint Solutions",
      employeeName: "Kavita Rao",
      otherName: "Metro Cowork Space",
      accentHex: [15, 118, 110],
      scale: 1.5,
      basePhone: "+9198302001",
    }),
  },
  {
    id: "seed_user_mod_rohan",
    name: "Rohan Deshmukh",
    email: "mod.rohan@test.com",
    username: "rohan_mod",
    role: UserRole.moderator,
    status: UserStatus.approved,
    contactNo: "+919810000003",
    occupation: "Compliance Moderator",
    address: "88 Shivajinagar, Mumbai",
    business: buildUserBusiness({
      slug: "rohan",
      businessName: "Deshmukh Retail Hub",
      customerName: "Star Mart Enterprises",
      supplierName: "WestCoast Distributors",
      employeeName: "Ajay More",
      otherName: "SafeGuard Security",
      accentHex: [109, 40, 217],
      scale: 1.2,
      basePhone: "+9198303001",
    }),
  },
  {
    id: "seed_user_arjun",
    name: "Arjun Patel",
    email: "arjun.patel@test.com",
    username: "arjun_patel",
    role: UserRole.user,
    status: UserStatus.approved,
    contactNo: "+919810000004",
    occupation: "Agro Merchant",
    address: "21 CG Road, Ahmedabad",
    business: buildUserBusiness({
      slug: "arjun",
      businessName: "Patel Agro Supplies",
      customerName: "Kisan Cooperative",
      supplierName: "Gujarat Seeds Ltd",
      employeeName: "Mahesh Solanki",
      otherName: "Highway Transport",
      accentHex: [22, 101, 52],
      scale: 1.3,
      basePhone: "+9198304001",
    }),
  },
  {
    id: "seed_user_sneha",
    name: "Sneha Nair",
    email: "sneha.nair@test.com",
    username: "sneha_nair",
    role: UserRole.user,
    status: UserStatus.approved,
    contactNo: "+919810000005",
    occupation: "Graphic Designer",
    address: "7 Panampilly Nagar, Kochi",
    business: buildUserBusiness({
      slug: "sneha",
      businessName: "Nair Design & Print",
      customerName: "Malabar Cafe Chain",
      supplierName: "ArtPaper Imports",
      employeeName: "Deepak Menon",
      otherName: "Studio Rentals Kochi",
      accentHex: [190, 24, 93],
      scale: 0.9,
      basePhone: "+9198305001",
    }),
  },
  {
    id: "seed_user_vikram",
    name: "Vikram Singh",
    email: "vikram.singh@test.com",
    username: "vikram_singh",
    role: UserRole.user,
    status: UserStatus.approved,
    contactNo: "+919810000006",
    occupation: "Auto Workshop Owner",
    address: "55 MI Road, Jaipur",
    business: buildUserBusiness({
      slug: "vikram",
      businessName: "Singh Auto Services",
      customerName: "Pink City Fleet",
      supplierName: "Jaipur Spare Parts",
      employeeName: "Imran Khan",
      otherName: "TowFast Roadside",
      accentHex: [180, 83, 9],
      scale: 1.1,
      basePhone: "+9198306001",
    }),
  },
];

async function main() {
  console.log("Starting Settlr test data seeding...\n");
  const hashedPassword = await hashPassword(SEED_PASSWORD);

  // 1. Get or create admin user
  let adminUser = await prisma.user.findFirst({
    where: { role: { contains: UserRole.admin } },
  });
  if (!adminUser) {
    adminUser = await ensureUser(
      {
        id: "seed_admin",
        name: "Admin",
        email: "admin@admin.com",
        username: "admin",
        role: UserRole.admin,
        status: UserStatus.approved,
        contactNo: "+919810000001",
        occupation: "Platform Administrator",
        address: "1 Corporate Park, Mumbai",
      },
      hashedPassword
    );
  } else {
    console.log(`Using existing admin user: ${adminUser.email} (${adminUser.id})`);
    await ensureCredentialAccount(adminUser.id, hashedPassword);
    await ensureUserSettings(adminUser.id);
  }

  // 2. Seed 2 full businesses for the admin user
  const biz1Stats = await seedBusiness(adminUser.id, ADMIN_BUSINESS_1);
  const biz2Stats = await seedBusiness(adminUser.id, ADMIN_BUSINESS_2);

  if (!adminUser.activeBusinessId) {
    await prisma.user.update({
      where: { id: adminUser.id },
      data: { activeBusinessId: biz1Stats.business.id },
    });
  }

  // 3. Seed 6 users (2 moderators + 4 general users), each with business, parties, transactions, soft-delete, and invoice
  const userStats = [];
  for (const userSpec of NON_ADMIN_USERS) {
    const user = await ensureUser(userSpec, hashedPassword);
    const bizStat = await seedBusiness(user.id, userSpec.business);
    if (!user.activeBusinessId) {
      await prisma.user.update({
        where: { id: user.id },
        data: { activeBusinessId: bizStat.business.id },
      });
    }
    userStats.push({ email: user.email, role: user.role, bizStat });
  }

  // 4. Print summary
  const allStats = [biz1Stats, biz2Stats, ...userStats.map((u) => u.bizStat)];
  const totalParties = allStats.reduce((sum, s) => sum + s.partiesTotal, 0);
  const totalDeletedParties = allStats.reduce((sum, s) => sum + s.softDeletedParties, 0);
  const totalActiveTx = allStats.reduce((sum, s) => sum + s.activeTransactions, 0);
  const totalDeletedTx = allStats.reduce((sum, s) => sum + s.txSoftDeleted, 0);
  const totalInvoices = allStats.reduce((sum, s) => sum + s.invoicesGenerated, 0);

  console.log("\n========================================");
  console.log("Settlr Test Data Seed Summary");
  console.log("========================================");
  console.log(`Admin businesses: 2 (${biz1Stats.business.name}, ${biz2Stats.business.name})`);
  console.log(
    `  Admin active txs: ${biz1Stats.activeTransactions + biz2Stats.activeTransactions} | soft-deleted txs: ${biz1Stats.txSoftDeleted + biz2Stats.txSoftDeleted}`
  );
  console.log(
    `Additional users: ${NON_ADMIN_USERS.length} (2 moderators, 4 general users)`
  );
  for (const entry of userStats) {
    console.log(
      `  - ${entry.email} [${entry.role}] -> ${entry.bizStat.business.name} (${entry.bizStat.partiesTotal} parties, ${entry.bizStat.activeTransactions} active / ${entry.bizStat.txSoftDeleted} deleted txs)`
    );
  }
  console.log(`Total seeded parties: ${totalParties} (${totalDeletedParties} soft-deleted)`);
  console.log(`Total seeded transactions: ${totalActiveTx + totalDeletedTx} (${totalActiveTx} active, ${totalDeletedTx} soft-deleted)`);
  console.log(`Sample invoice images written/verified in uploads/${INVOICE_DIR}/: ${totalInvoices} new`);
  console.log(`Default password for newly created credential accounts: ${SEED_PASSWORD}`);
  console.log("========================================\n");
}

main()
  .catch((e) => {
    console.error("Seed script failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
