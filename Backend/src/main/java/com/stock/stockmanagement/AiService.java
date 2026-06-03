package com.stock.stockmanagement;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;

@Service
public class AiService {

    @Value("${openrouter.api.key:}")
    private String apiKey;

    @Value("${openrouter.model:meta-llama/llama-3.1-8b-instruct:free}")
    private String model;

    private static final String OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

    private final HttpClient httpClient = HttpClient.newHttpClient();

    public String chat(String userMessage, String inventoryContext) throws Exception {
        if (apiKey == null || apiKey.isBlank() || apiKey.equals("your-openrouter-api-key-here")) {
            throw new RuntimeException("OpenRouter API key not configured. Add your key to the .env file.");
        }

        String systemPrompt = buildSystemPrompt(inventoryContext);
        return callOpenRouter(systemPrompt, userMessage);
    }

    public String optimizePrice(String productName, int bp, int sp) throws Exception {
        if (apiKey == null || apiKey.isBlank() || apiKey.equals("your-openrouter-api-key-here")) {
            throw new RuntimeException("OpenRouter API key not configured. Add your key to the .env file.");
        }

        String systemPrompt = "You are an expert retail pricing analyst. Analyze the margin and suggest pricing strategy. Keep your answer under 3-4 sentences. Be concise and give a specific recommendation.";
        String userMessage = String.format("Product: %s. Buying Price: ₹%d. Current Selling Price: ₹%d. Analyze my markup and suggest if I should increase, decrease, or keep the price to maximize profit and sales volume.", productName, bp, sp);
        
        return callOpenRouter(systemPrompt, userMessage);
    }

    private String callOpenRouter(String systemPrompt, String userMessage) throws Exception {
        String requestBody = """
            {
                "model": "%s",
                "messages": [
                    {"role": "system", "content": %s},
                    {"role": "user", "content": %s}
                ],
                "max_tokens": 1024,
                "temperature": 0.7
            }
            """.formatted(model, escapeJson(systemPrompt), escapeJson(userMessage));

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(OPENROUTER_URL))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer " + apiKey)
                .header("HTTP-Referer", "http://localhost:8080")
                .header("X-Title", "Stock Management AI")
                .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                .build();

        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() != 200) {
            throw new RuntimeException("OpenRouter API error (HTTP " + response.statusCode() + "): " + response.body());
        }

        return extractContent(response.body());
    }

    private String buildSystemPrompt(String inventoryContext) {
        return """
            You are an AI-powered Stock Management Assistant. You help business owners manage their inventory intelligently.
            
            Your capabilities:
            - Analyze inventory levels and suggest restocking
            - Provide pricing strategy advice (markup analysis, competitive pricing)
            - Identify slow-moving and fast-moving products
            - Suggest which products to focus on for maximum profit
            - Answer any inventory-related questions
            - Provide demand forecasting insights based on transaction patterns
            - Alert about low stock items
            - Calculate and explain profit margins
            
            CURRENT INVENTORY DATA:
            """ + inventoryContext + """
            
            Rules:
            - Be concise and actionable in your responses
            - Use ₹ (Rupees) for currency
            - Format numbers with commas for readability
            - If asked about something not related to inventory/business, politely redirect
            - Provide specific recommendations based on the actual inventory data shown above
            - Use bullet points and clear formatting
            """;
    }

    public String buildInventoryContext(List<Stock> stocks, List<StockTransaction> transactions, java.util.Map<String, Object> balanceStats) {
        StringBuilder ctx = new StringBuilder();

        ctx.append("\n--- PRODUCTS IN STOCK ---\n");
        if (stocks.isEmpty()) {
            ctx.append("No products currently in inventory.\n");
        } else {
            ctx.append(String.format("%-20s %-8s %-10s %-10s %-12s\n", "Product", "Qty", "Buy(₹)", "Sell(₹)", "Margin(%)"));
            for (Stock s : stocks) {
                double margin = s.bp > 0 ? ((double)(s.sp - s.bp) / s.bp) * 100 : 0;
                ctx.append(String.format("%-20s %-8d %-10d %-10d %-12.1f\n", s.pro, s.qty, s.bp, s.sp, margin));
            }
            ctx.append("Total unique products: ").append(stocks.size()).append("\n");
        }

        ctx.append("\n--- FINANCIAL SUMMARY ---\n");
        if (balanceStats != null) {
            ctx.append("Starting Balance: ₹").append(balanceStats.getOrDefault("startingBalance", 0)).append("\n");
            ctx.append("Total Spent: ₹").append(balanceStats.getOrDefault("totalSpent", 0)).append("\n");
            ctx.append("Total Earned: ₹").append(balanceStats.getOrDefault("totalEarned", 0)).append("\n");
            ctx.append("Current Balance: ₹").append(balanceStats.getOrDefault("currentBalance", 0)).append("\n");
            ctx.append("Net Profit/Loss: ₹").append(balanceStats.getOrDefault("profit", 0)).append("\n");
        }

        ctx.append("\n--- RECENT TRANSACTIONS (last 20) ---\n");
        if (transactions.isEmpty()) {
            ctx.append("No transactions recorded yet.\n");
        } else {
            int limit = Math.min(20, transactions.size());
            for (int i = 0; i < limit; i++) {
                StockTransaction tx = transactions.get(i);
                ctx.append(String.format("[%s] %s — %s x%d @ ₹%d each | %s\n",
                        tx.transactionDate != null ? tx.transactionDate.toString() : "N/A",
                        tx.type, tx.pro, tx.qty, tx.pricePerUnit,
                        tx.note != null ? tx.note : ""));
            }
            ctx.append("Total transactions: ").append(transactions.size()).append("\n");
        }

        return ctx.toString();
    }

    private String extractContent(String jsonResponse) {
        int choicesIdx = jsonResponse.indexOf("\"choices\"");
        if (choicesIdx == -1) return "AI returned an unexpected response format.";

        int contentIdx = jsonResponse.indexOf("\"content\"", choicesIdx);
        if (contentIdx == -1) return "AI returned an unexpected response format.";

        int colonIdx = jsonResponse.indexOf(":", contentIdx);
        int startQuote = jsonResponse.indexOf("\"", colonIdx + 1);
        if (startQuote == -1) return "AI returned an unexpected response format.";

        StringBuilder result = new StringBuilder();
        int i = startQuote + 1;
        while (i < jsonResponse.length()) {
            char c = jsonResponse.charAt(i);
            if (c == '\\' && i + 1 < jsonResponse.length()) {
                char next = jsonResponse.charAt(i + 1);
                switch (next) {
                    case '"': result.append('"'); i += 2; continue;
                    case '\\': result.append('\\'); i += 2; continue;
                    case 'n': result.append('\n'); i += 2; continue;
                    case 'r': result.append('\r'); i += 2; continue;
                    case 't': result.append('\t'); i += 2; continue;
                    default: result.append(c); i++; continue;
                }
            }
            if (c == '"') break;
            result.append(c);
            i++;
        }

        return result.toString().trim();
    }

    private String escapeJson(String text) {
        if (text == null) return "\"\"";
        StringBuilder sb = new StringBuilder("\"");
        for (char c : text.toCharArray()) {
            switch (c) {
                case '"': sb.append("\\\""); break;
                case '\\': sb.append("\\\\"); break;
                case '\n': sb.append("\\n"); break;
                case '\r': sb.append("\\r"); break;
                case '\t': sb.append("\\t"); break;
                default:
                    if (c < 0x20) {
                        sb.append(String.format("\\u%04x", (int) c));
                    } else {
                        sb.append(c);
                    }
            }
        }
        sb.append("\"");
        return sb.toString();
    }
}
