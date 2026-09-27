package miranne;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class AlmiraApplication {

    public static void main(String[] args) {
        SpringApplication.run(AlmiraApplication.class, args);
    }
}
