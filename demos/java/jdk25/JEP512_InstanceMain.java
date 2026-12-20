// JEP 512: Compact Source Files and Instance Main Methods
int square(int n) {
    return n * n;
}

void main() {
    System.out.println("Instance class: " + getClass().getSimpleName());
    System.out.println("square(7): " + square(7));
}
