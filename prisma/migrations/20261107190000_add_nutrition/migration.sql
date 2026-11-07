CREATE TABLE "NutritionProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "goal" TEXT NOT NULL DEFAULT 'maintenance',
    "heightCm" DOUBLE PRECISION,
    "age" INTEGER,
    "gymDays" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "plan" TEXT NOT NULL DEFAULT '',
    "routine" TEXT NOT NULL DEFAULT '',
    "reminder" TEXT NOT NULL DEFAULT '',
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "NutritionProfile_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "NutritionTarget" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "effectiveDate" TEXT NOT NULL,
    "calories" DOUBLE PRECISION NOT NULL,
    "protein" DOUBLE PRECISION NOT NULL,
    "carbs" DOUBLE PRECISION NOT NULL,
    "fat" DOUBLE PRECISION NOT NULL,
    "waterMl" INTEGER NOT NULL,
    "source" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "NutritionTarget_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "NutritionMeal" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "time" TEXT NOT NULL,
    "slot" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "items" JSONB NOT NULL,
    "notes" TEXT NOT NULL DEFAULT '',
    "followedPlan" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "NutritionMeal_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "NutritionDay" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "waterMl" INTEGER NOT NULL DEFAULT 0,
    "complete" BOOLEAN NOT NULL DEFAULT false,
    "sleepStart" TEXT NOT NULL DEFAULT '',
    "sleepEnd" TEXT NOT NULL DEFAULT '',
    "workStart" TEXT NOT NULL DEFAULT '',
    "workEnd" TEXT NOT NULL DEFAULT '',
    "dayOff" BOOLEAN NOT NULL DEFAULT false,
    "workout" TEXT NOT NULL DEFAULT '',
    "workoutMinutes" INTEGER NOT NULL DEFAULT 0,
    "weightKg" DOUBLE PRECISION,
    "energy" INTEGER,
    "notes" TEXT NOT NULL DEFAULT '',
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "NutritionDay_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "NutritionProfile_userId_key" ON "NutritionProfile"("userId");
CREATE UNIQUE INDEX "NutritionTarget_userId_effectiveDate_key" ON "NutritionTarget"("userId", "effectiveDate");
CREATE INDEX "NutritionMeal_userId_date_idx" ON "NutritionMeal"("userId", "date");
CREATE UNIQUE INDEX "NutritionDay_userId_date_key" ON "NutritionDay"("userId", "date");
ALTER TABLE "NutritionProfile" ADD CONSTRAINT "NutritionProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "NutritionTarget" ADD CONSTRAINT "NutritionTarget_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "NutritionMeal" ADD CONSTRAINT "NutritionMeal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "NutritionDay" ADD CONSTRAINT "NutritionDay_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
