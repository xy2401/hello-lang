import java.util.Arrays;

public class SingleFileApp {
    public static void main(String[] args) {
        // java SingleFileApp.java 10 20 30
        int sum = Arrays.stream(args).mapToInt(Integer::parseInt).sum();
        System.out.println("Arguments: " + Arrays.toString(args));
        System.out.println("Sum: " + sum);
    }
}
