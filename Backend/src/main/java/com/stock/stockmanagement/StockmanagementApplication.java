package com.stock.stockmanagement;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.web.client.RestClient;

@SpringBootApplication
public class StockmanagementApplication {
	@Value("${openrouter.api.key:}")
	private String apiKey;
	public static void main(String[] args) {
		SpringApplication.run(StockmanagementApplication.class, args);
	}

	@Bean
	public RestClient restClient(){
		return RestClient.builder()
				.baseUrl("https://openrouter.ai")
				.defaultHeader("Authorization","Bearer "+apiKey)
				.build();
	}
}
