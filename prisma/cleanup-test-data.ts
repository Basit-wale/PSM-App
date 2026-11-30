import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DIRECT_URL!,
  }),
});

async function main() {
  console.log("Starting production test-data cleanup...");

  const results = await prisma.$transaction(
    async (tx) => {
      // Sales and payments
      const payments = await tx.payment.deleteMany();
      const saleItems = await tx.saleItem.deleteMany();
      const sales = await tx.sale.deleteMany();

      // Appointments
      const appointmentServices = await tx.appointmentService.deleteMany();
      const appointments = await tx.appointment.deleteMany();

      // Expenses and accounting records
      const expenses = await tx.expense.deleteMany();
      const journalEntryLines = await tx.journalEntryLine.deleteMany();
      const journalEntries = await tx.journalEntry.deleteMany();

      // Inventory history
      const inventoryMovements = await tx.inventoryMovement.deleteMany();

      // Customer records
      const customerBranches = await tx.customerBranch.deleteMany();
      const smsRecipients = await tx.smsRecipient.deleteMany();
      const smsCampaigns = await tx.smsCampaign.deleteMany();
      const customers = await tx.customer.deleteMany();

      // Other test records
      const auditLogs = await tx.auditLog.deleteMany();
      const manualPerformanceEntries =
        await tx.manualPerformanceEntry.deleteMany();

      // Preserve inventory records, but reset every quantity to zero
      const inventoryBalances = await tx.inventoryBalance.updateMany({
        data: {
          quantity: 0,
        },
      });

      return {
        payments: payments.count,
        saleItems: saleItems.count,
        sales: sales.count,
        appointmentServices: appointmentServices.count,
        appointments: appointments.count,
        expenses: expenses.count,
        journalEntryLines: journalEntryLines.count,
        journalEntries: journalEntries.count,
        inventoryMovements: inventoryMovements.count,
        customerBranches: customerBranches.count,
        smsRecipients: smsRecipients.count,
        smsCampaigns: smsCampaigns.count,
        customers: customers.count,
        auditLogs: auditLogs.count,
        manualPerformanceEntries: manualPerformanceEntries.count,
        inventoryBalancesReset: inventoryBalances.count,
      };
    },
    {
      maxWait: 10000,
      timeout: 60000,
    },
  );

  console.log("\nCLEANUP COMPLETED SUCCESSFULLY");
  console.table(results);
}

main()
  .catch((error) => {
    console.error("\nCLEANUP FAILED. Transaction should have rolled back.");
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
