import { GoogleGenAI, Type } from "@google/genai";
import { FinancialReport, ReportType } from "../types";

const getClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) throw new Error("API Key is missing. Please check your environment configuration.");
    return new GoogleGenAI({ apiKey });
};

export const analyzeFinancialData = async (
    csvData: string, 
    period: string,
    requestedTypes: ReportType[],
    historicalCsvData?: string | null
): Promise<FinancialReport> => {
    try {
        const ai = getClient();

        if (!csvData || csvData.trim().length < 10) {
            throw new Error("The file content appears to be empty or too short.");
        }

        // Check which extra sections are needed
        const needsBudgetComparison = requestedTypes.includes(ReportType.BUDGET_COMPARISON);
        const needsNextYearBudget = requestedTypes.includes(ReportType.NEXT_YEAR_BUDGET);
        const needsBusinessPlan = requestedTypes.includes(ReportType.BUSINESS_PLAN);
        const needsPriorYearComparison = requestedTypes.includes(ReportType.PRIOR_YEAR_COMPARISON);

        let prompt = `
    You are an expert CFO and Business Strategist. 
    Analyze the provided raw financial transaction data for the CURRENT period: ${period}.
    
    === CURRENT PERIOD DATA ===
    ${csvData.substring(0, 400000)}
    `;

        if (historicalCsvData) {
            prompt += `
    
    === HISTORICAL DATA (Previous Years/Periods) ===
    ${historicalCsvData.substring(0, 300000)}
    
    Use this historical data to identify trends, compare performance, and make accurate projections.
    `;
        }

        prompt += `
    ### Core Tasks (Always Required)
    1. **Categorize Transactions**: Group into standard accounting categories (Meals, Transport, Office, Rent, Services, Salaries, Marketing, etc.).
    2. **Separate Assets**: Identify large one-time purchases (>1M KRW) for the Balance Sheet (e.g., Laptops, Deposit, Vehicles).
    3. **Calculate Totals**: Revenue, Expense, Net Income for the CURRENT period.
    `;

        if (needsBudgetComparison) {
            prompt += `
    ### Task: Budget vs Actual Comparison
    - Since no original budget was provided, **reverse-engineer a logical budget** based on the actual spending. Assume the company aimed for standard industry efficiency.
    - Compare this "Estimated Budget" vs "Actuals".
    - Calculate Variance (Actual - Budget) and Variance %.
    - Provide a short note explaining significant variances.
            `;
        }

        if (needsNextYearBudget) {
            prompt += `
    ### Task: Next Year Budget Proposal
    - Propose a budget for the *Next Fiscal Year* based on current trends.
    - Apply realistic growth rates (e.g., inflation, business expansion).
    - Provide a "Rationale" for changes (e.g., "Increased marketing for growth", "Fixed cost adjustment").
            `;
        }

        if (needsPriorYearComparison) {
             prompt += `
    ### Task: Prior Year Comparison
    - Compare CURRENT PERIOD spending/revenue against the HISTORICAL DATA provided.
    - If Historical Data matches the previous year, use it directly.
    - If no explicit Historical Data is provided, try to detect if the "Current Period Data" actually contains multiple years. If so, separate them. If not, omit this section or estimate based on typical seasonality if strictly required (but prefer omission if no data).
    - Calculate Change Amount and Change %.
             `;
        }

        if (needsBusinessPlan) {
            prompt += `
    ### Task: Next Year Business Plan
    - Draft a strategic business plan based on this financial performance.
    - Sections should include: Executive Summary, Market Analysis (inferred from spending/revenue patterns), Strategic Goals, and Financial Outlook.
    - Tone: Professional, visionary, and data-driven.
            `;
        }

        prompt += `
    ### Output Format
    Return ONLY JSON matching the schema below.
    `;

        // Base Schema Properties
        const properties: any = {
            year: { type: Type.STRING },
            title: { type: Type.STRING },
            totalRevenue: { type: Type.NUMBER },
            totalExpense: { type: Type.NUMBER },
            netIncome: { type: Type.NUMBER },
            revenueItems: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        label: { type: Type.STRING },
                        amount: { type: Type.NUMBER },
                        percentage: { type: Type.STRING }
                    }
                }
            },
            expenseItems: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        label: { type: Type.STRING },
                        amount: { type: Type.NUMBER },
                        percentage: { type: Type.STRING }
                    }
                }
            },
            assets: {
                type: Type.OBJECT,
                properties: {
                    total: { type: Type.NUMBER },
                    current: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                label: { type: Type.STRING },
                                amount: { type: Type.NUMBER }
                            }
                        }
                    },
                    nonCurrent: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                label: { type: Type.STRING },
                                amount: { type: Type.NUMBER }
                            }
                        }
                    }
                }
            }
        };

        // Add optional schema parts based on request
        if (needsBudgetComparison) {
            properties.budgetComparison = {
                type: Type.OBJECT,
                properties: {
                    totalBudget: { type: Type.NUMBER },
                    totalActual: { type: Type.NUMBER },
                    items: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                category: { type: Type.STRING },
                                budget: { type: Type.NUMBER },
                                actual: { type: Type.NUMBER },
                                variance: { type: Type.NUMBER },
                                variancePercent: { type: Type.STRING },
                                note: { type: Type.STRING }
                            }
                        }
                    }
                }
            };
        }

        if (needsNextYearBudget) {
            properties.nextYearBudget = {
                type: Type.OBJECT,
                properties: {
                    totalCurrent: { type: Type.NUMBER },
                    totalProposed: { type: Type.NUMBER },
                    items: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                category: { type: Type.STRING },
                                currentAmount: { type: Type.NUMBER },
                                proposedAmount: { type: Type.NUMBER },
                                changePercent: { type: Type.STRING },
                                rationale: { type: Type.STRING }
                            }
                        }
                    }
                }
            };
        }

        if (needsPriorYearComparison) {
            properties.priorYearComparison = {
                type: Type.OBJECT,
                properties: {
                    totalCurrent: { type: Type.NUMBER },
                    totalPrior: { type: Type.NUMBER },
                    items: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                category: { type: Type.STRING },
                                currentAmount: { type: Type.NUMBER },
                                priorAmount: { type: Type.NUMBER },
                                changeAmount: { type: Type.NUMBER },
                                changePercent: { type: Type.STRING }
                            }
                        }
                    }
                }
            };
        }

        if (needsBusinessPlan) {
            properties.businessPlan = {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    sections: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                heading: { type: Type.STRING },
                                content: { type: Type.STRING }
                            }
                        }
                    }
                }
            };
        }

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-preview-09-2025', 
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: properties
                }
            }
        });

        if (!response.text) {
            throw new Error("The AI returned an empty response. The data might be unclear.");
        }

        try {
            return JSON.parse(response.text) as FinancialReport;
        } catch (e) {
            console.error("JSON Parsing failed", response.text);
            throw new Error("Failed to format the report. The AI response was not valid JSON.");
        }

    } catch (error: any) {
        console.error("Analysis Error:", error);
        let message = error.message || "An error occurred during analysis.";
        if (error.message.includes("API Key")) message = "Configuration Error: API Key is missing.";
        else if (error.status === 429) message = "Service is busy. Please try again later.";
        
        throw new Error(message);
    }
};