package com.stock.stockmanagement;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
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

    public String ask(String query, String userId,List<Map<String, String>> history){
        //retrieval
        SearchRequest.Builder searchBuilder = SearchRequest.builder()
                .query(query)
                .topK(10);
        if (userId != null) {
            searchBuilder.filterExpression("userId == '" + userId + "'");
        }
        StringBuilder his=new StringBuilder();
        for(Map<String,String> i:history){
            his.append("\nUser:"+i.get("user")+"\nIIOS Bot:"+i.get("bot"));
        }
        List<Document> chunks= vectorStore.similaritySearch(searchBuilder.build());
        String context=chunks.stream()
                .map(Document::getText)
                .collect(Collectors.joining("\n"));
        //augmentation (query+ context+ instruction) in openai request format
        Map<String, Object> requestBody = Map.of(
                "model", "openrouter/free",
                "messages", List.of(
                        Map.of("role", "system", "content", instruction+"\n History: \n"+his.toString()+"\n context:\n"+context),//tell role along with content
                        Map.of("role", "user", "content", query)
                )
        );
        //generation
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
}