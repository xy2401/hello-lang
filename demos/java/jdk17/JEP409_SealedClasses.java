import java.util.Arrays;
import java.util.List;

sealed interface Shape permits Circle, Rectangle {
    double area();
}

record Circle(double radius) implements Shape {
    public double area() { return Math.PI * radius * radius; }
}

record Rectangle(double width, double height) implements Shape {
    public double area() { return width * height; }
}

public class JEP409_SealedClasses {
    public static void main(String[] args) {
        var names = Arrays.stream(Shape.class.getPermittedSubclasses())
                .map(Class::getSimpleName).sorted().toList();
        assert Shape.class.isSealed() && names.equals(List.of("Circle", "Rectangle"));
        System.out.println("Sealed: " + Shape.class.isSealed());
        System.out.println("Permitted: " + names);
        for (Shape shape : List.of(new Circle(5), new Rectangle(3, 4))) {
            System.out.println(shape.getClass().getSimpleName() + " area: " + shape.area());
        }
    }
}
