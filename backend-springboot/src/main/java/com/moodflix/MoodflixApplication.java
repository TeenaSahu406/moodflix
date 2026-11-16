package com.moodflix;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class MoodflixApplication {
    public static void main(String[] args) {
        SpringApplication.run(MoodflixApplication.class, args);
        System.out.println("🎬 MoodFlix Spring Boot backend running on http://localhost:5000");
    }
}
