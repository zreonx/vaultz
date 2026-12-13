"use client";

import { useState } from "react";
import {
  ArrowLeftRight,
  Calculator as CalculatorIcon,
  PiggyBank,
  Receipt,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { CurrencyConverter } from "./components/currency-converter";
import { StandardCalculator } from "./components/standard-calculator";
import { LoanCalculator } from "./components/loan-calculator";
import { SavingsProjector } from "./components/savings-projector";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function ToolsFeatureView() {
  const [activeTab, setActiveTab] = useState<string>("converter");

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <PageHeader
        title="Calculators & Tools"
        description="Financial utilities for currency conversion, arithmetic, loan repayments, and compound interest."
      />

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid h-auto max-w-2xl grid-cols-2 p-1 sm:grid-cols-4">
          <TabsTrigger
            value="converter"
            className="flex items-center gap-2 py-2 text-xs sm:text-sm"
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span>Converter</span>
          </TabsTrigger>
          <TabsTrigger
            value="calculator"
            className="flex items-center gap-2 py-2 text-xs sm:text-sm"
          >
            <CalculatorIcon className="w-4 h-4" />
            <span>Calculator</span>
          </TabsTrigger>
          <TabsTrigger
            value="loan"
            className="flex items-center gap-2 py-2 text-xs sm:text-sm"
          >
            <Receipt className="w-4 h-4" />
            <span>Loan & IOU</span>
          </TabsTrigger>
          <TabsTrigger
            value="savings"
            className="flex items-center gap-2 py-2 text-xs sm:text-sm"
          >
            <PiggyBank className="w-4 h-4" />
            <span>Savings Plan</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="converter" className="m-0 focus-visible:outline-none">
          <CurrencyConverter />
        </TabsContent>

        <TabsContent value="calculator" className="m-0 focus-visible:outline-none">
          <StandardCalculator />
        </TabsContent>

        <TabsContent value="loan" className="m-0 focus-visible:outline-none">
          <LoanCalculator />
        </TabsContent>

        <TabsContent value="savings" className="m-0 focus-visible:outline-none">
          <SavingsProjector />
        </TabsContent>
      </Tabs>
    </div>
  );
}
