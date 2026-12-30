package com.stock.stockmanagement;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AiService {
    @Value("${instruction}")
    private String instruction;
    private VectorStore vectorStore;
    private final RestClient restClient;
    AiService(VectorStore vectorStore, RestClient restClient){
        this.vectorStore=vectorStore;
        this.restClient=restClient;
    }

    public String ask(String query){
        return ask(query, null);
    }

    public String ask(String query, Long userId){
        SearchRequest.Builder searchBuilder = SearchRequest.builder()
                .query(query)
                .topK(100);
        if (userId != null) {
            searchBuilder.filterExpression("userId == '" + userId + "'");
        }
        List<Document> chunks= vectorStore.similaritySearch(searchBuilder.build());
        String context=chunks.stream()
                .map(Document::getText)
                .collect(Collectors.joining("\n"));
        //augmentation (query+ context+ instruction) in openai request format
        Map<String, Object> requestBody = Map.of(
                "model", "openrouter/free", // <-- Put "openrouter/free" here, NOT in .uri()
                "messages", List.of(
                        Map.of("role", "system", "content", instruction+"\n context:\n"+context),//tell role along with content
                        Map.of("role", "user", "content", query)
                )
        );
        return (String)((Map)((Map) ((List) restClient.post()
                .uri("/api/v1/chat/completions")
                .body(requestBody)
                .retrieve()
                .body(Map.class)//we got response in map format
                .get("choices"))
        .get(0))
        .get("message"))
        .get("content");//now just extract the chat response for user with type casting as object got no get


    }

    public String chat(String userMessage, String inventoryContext) {
        return ask(userMessage + "\n" + inventoryContext);
    }

    public String optimizePrice(String productName, int bp, int sp) {
        return optimizePrice(productName, bp, sp, null);
    }

    public String optimizePrice(String productName, int bp, int sp, Long userId) {
        String userMessage = String.format(
                "Product: %s. Buying Price: %d. Current Selling Price: %d. Analyze my markup and suggest if I should increase, decrease, or keep the price to maximize profit and sales volume.",
                productName, bp, sp
        );
        return ask(userMessage, userId);
    }

    public String buildInventoryContext(List<Stock> stocks, List<StockTransaction> transactions, Map<String, Object> balanceStats) {
        StringBuilder ctx = new StringBuilder();
        if (balanceStats != null) {
            ctx.append("Balance Stats: ").append(balanceStats).append("\n");
        }
        if (stocks != null && !stocks.isEmpty()) {
            ctx.append("Current Inventory:\n");
            for (Stock s : stocks) {
                ctx.append(String.format("- %s: qty=%d, bp=%d, sp=%d\n", s.pro, s.qty, s.bp, s.sp));
            }
        }
        if (transactions != null && !transactions.isEmpty()) {
            ctx.append("Recent Transactions: ").append(transactions.size()).append("\n");
        }
        return ctx.toString();
    }
}