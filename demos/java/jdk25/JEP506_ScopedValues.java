public class JEP506_ScopedValues {
    private static final ScopedValue<String> USER = ScopedValue.newInstance();

    public static void main(String[] args) {
        ScopedValue.where(USER, "Alice").run(() -> {
            System.out.println("Outer: " + USER.get());
            ScopedValue.where(USER, "Bob").run(() -> System.out.println("Inner: " + USER.get()));
            System.out.println("Restored: " + USER.get());
        });
        assert !USER.isBound();
        System.out.println("Bound after scope: " + USER.isBound());
    }
}
