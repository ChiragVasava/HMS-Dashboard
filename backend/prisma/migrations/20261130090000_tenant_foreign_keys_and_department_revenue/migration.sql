BEGIN;
-- DropForeignKey
ALTER TABLE "Appointment" DROP CONSTRAINT "Appointment_departmentId_fkey";

-- DropForeignKey
ALTER TABLE "Appointment" DROP CONSTRAINT "Appointment_doctorId_fkey";

-- DropForeignKey
ALTER TABLE "Appointment" DROP CONSTRAINT "Appointment_patientId_fkey";

-- DropForeignKey
ALTER TABLE "Doctor" DROP CONSTRAINT "Doctor_departmentId_fkey";

-- DropForeignKey
ALTER TABLE "Doctor" DROP CONSTRAINT "Doctor_userId_fkey";

-- DropForeignKey
ALTER TABLE "Patient" DROP CONSTRAINT "Patient_departmentId_fkey";

-- DropForeignKey
ALTER TABLE "PatientReport" DROP CONSTRAINT "PatientReport_patientId_fkey";

-- DropForeignKey
ALTER TABLE "Transaction" DROP CONSTRAINT "Transaction_patientId_fkey";

-- DropForeignKey
ALTER TABLE "Visit" DROP CONSTRAINT "Visit_appointmentId_fkey";

-- DropForeignKey
ALTER TABLE "Visit" DROP CONSTRAINT "Visit_doctorId_fkey";

-- DropForeignKey
ALTER TABLE "Visit" DROP CONSTRAINT "Visit_patientId_fkey";

-- DropIndex
DROP INDEX "Appointment_hospitalId_patientId_idx";

-- AlterTable
ALTER TABLE "Transaction" ADD COLUMN     "departmentId" TEXT;

-- CreateIndex
CREATE INDEX "Appointment_hospitalId_patientId_scheduledAt_idx" ON "Appointment"("hospitalId", "patientId", "scheduledAt");

-- CreateIndex
CREATE INDEX "Appointment_hospitalId_departmentId_scheduledAt_idx" ON "Appointment"("hospitalId", "departmentId", "scheduledAt");

-- CreateIndex
CREATE UNIQUE INDEX "Appointment_hospitalId_id_key" ON "Appointment"("hospitalId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Department_hospitalId_id_key" ON "Department"("hospitalId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Doctor_hospitalId_userId_key" ON "Doctor"("hospitalId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "Doctor_hospitalId_id_key" ON "Doctor"("hospitalId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Patient_hospitalId_id_key" ON "Patient"("hospitalId", "id");

-- CreateIndex
CREATE INDEX "Transaction_hospitalId_departmentId_createdAt_idx" ON "Transaction"("hospitalId", "departmentId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "User_hospitalId_id_key" ON "User"("hospitalId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Visit_hospitalId_appointmentId_key" ON "Visit"("hospitalId", "appointmentId");

-- AddForeignKey
ALTER TABLE "Patient" ADD CONSTRAINT "Patient_hospitalId_departmentId_fkey" FOREIGN KEY ("hospitalId", "departmentId") REFERENCES "Department"("hospitalId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Doctor" ADD CONSTRAINT "Doctor_hospitalId_userId_fkey" FOREIGN KEY ("hospitalId", "userId") REFERENCES "User"("hospitalId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Doctor" ADD CONSTRAINT "Doctor_hospitalId_departmentId_fkey" FOREIGN KEY ("hospitalId", "departmentId") REFERENCES "Department"("hospitalId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_hospitalId_patientId_fkey" FOREIGN KEY ("hospitalId", "patientId") REFERENCES "Patient"("hospitalId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_hospitalId_doctorId_fkey" FOREIGN KEY ("hospitalId", "doctorId") REFERENCES "Doctor"("hospitalId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_hospitalId_departmentId_fkey" FOREIGN KEY ("hospitalId", "departmentId") REFERENCES "Department"("hospitalId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Visit" ADD CONSTRAINT "Visit_hospitalId_appointmentId_fkey" FOREIGN KEY ("hospitalId", "appointmentId") REFERENCES "Appointment"("hospitalId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Visit" ADD CONSTRAINT "Visit_hospitalId_patientId_fkey" FOREIGN KEY ("hospitalId", "patientId") REFERENCES "Patient"("hospitalId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Visit" ADD CONSTRAINT "Visit_hospitalId_doctorId_fkey" FOREIGN KEY ("hospitalId", "doctorId") REFERENCES "Doctor"("hospitalId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientReport" ADD CONSTRAINT "PatientReport_hospitalId_patientId_fkey" FOREIGN KEY ("hospitalId", "patientId") REFERENCES "Patient"("hospitalId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_hospitalId_departmentId_fkey" FOREIGN KEY ("hospitalId", "departmentId") REFERENCES "Department"("hospitalId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_hospitalId_patientId_fkey" FOREIGN KEY ("hospitalId", "patientId") REFERENCES "Patient"("hospitalId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
COMMIT;

