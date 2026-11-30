import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL! }),
});

async function main() {
  const counts = {
    customers: await prisma.customer.count(),
    sales: await prisma.sale.count(),
    saleItems: await prisma.saleItem.count(),
    payments: await prisma.payment.count(),
    appointments: await prisma.appointment.count(),
    appointmentServices: await prisma.appointmentService.count(),
    expenses: await prisma.expense.count(),
    inventoryMovements: await prisma.inventoryMovement.count(),
    inventoryBalances: await prisma.inventoryBalance.count(),
    auditLogs: await prisma.auditLog.count(),
    journalEntries: await prisma.journalEntry.count(),
    journalEntryLines: await prisma.journalEntryLine.count(),
    smsCampaigns: await prisma.smsCampaign.count(),
    smsRecipients: await prisma.smsRecipient.count(),
    manualPerformanceEntries: await prisma.manualPerformanceEntry.count(),
  };

  console.log("\nDATABASE CLEANUP INSPECTION");
  console.table(counts);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
