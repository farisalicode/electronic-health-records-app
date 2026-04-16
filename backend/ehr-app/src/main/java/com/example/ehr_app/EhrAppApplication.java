package com.example.ehr_app;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import java.util.Map;

@SpringBootApplication
public class EhrAppApplication {

	public static void main(String[] args) {
		System.out.println("Start of spring boot project.");

		// Load .env file
		Dotenv dotenv = Dotenv.load();
		Map<String, String> env = System.getenv();

//		Scanner scanner = new Scanner(System.in);
//		BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
//
//		while (true) {
//			// Read a string
//			System.out.print("Enter a string: ");
//			scanner.nextLine(); // Consume the leftover newline
//			String str = scanner.nextLine();
//			if (str.equals("exit")) {
//				break;
//			}
//			System.out.println("You entered: " + str);
//			System.out.println("Generated hash: " + passwordEncoder.encode(str));
//		}
//
//		scanner.close();

		// Set environment variables for Spring Boot
		System.setProperty("POSTGRES_DB_URL", dotenv.get("POSTGRES_DB_URL"));
		System.setProperty("POSTGRES_USER", dotenv.get("POSTGRES_USER"));
		System.setProperty("POSTGRES_PASSWORD", dotenv.get("POSTGRES_PASSWORD"));

		SpringApplication.run(EhrAppApplication.class, args);
	}

}
