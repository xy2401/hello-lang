import java.time.Instant;
import java.time.LocalDate;
import java.time.Period;
import java.time.ZoneId;
import java.time.ZonedDateTime;

public class JEP150_DateTime {
    public static void main(String[] args) {
        Instant instant = Instant.parse("2024-02-29T15:30:00Z");
        ZonedDateTime tokyo = instant.atZone(ZoneId.of("Asia/Tokyo"));
        Period gap = Period.between(LocalDate.of(2012, 3, 1), tokyo.toLocalDate());
        assert tokyo.toInstant().equals(instant) && gap.equals(Period.ofYears(12));
        System.out.println("UTC: " + instant);
        System.out.println("Tokyo: " + tokyo);
        System.out.println("Period: " + gap);
    }
}
