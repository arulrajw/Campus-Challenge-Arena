package dbms.project.CampusChallengeArena;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.persistence.autoconfigure.EntityScan;

import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = {"dbms.project.CampusChallengeArena", "com.campusarena"})
@EntityScan(basePackages = {"com.campusarena.model", "dbms.project.CampusChallengeArena"})
@EnableJpaRepositories(basePackages = {"com.campusarena.repository", "dbms.project.CampusChallengeArena"})
public class CampusChallengeArenaApplication {
	public static void main(String[] args) {
		SpringApplication.run(CampusChallengeArenaApplication.class, args);
	}
}