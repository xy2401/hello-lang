fn calculate_length(s: &str) -> usize {
    s.len()
}

fn append_world(s: &mut String) {
    s.push_str(" World!");
}

struct User {
    name: String,
    age: u32,
}

fn main() {
    println!("Rust Ownership & Borrowing Demo:");
    let mut s = String::from("Hello, Rust 2021");
    let len = calculate_length(&s);
    println!("Borrowed string length: {}", len);

    append_world(&mut s);
    println!("Mutated string: {}", s);

    let user = User { name: String::from("Alice"), age: 30 };
    // Edition 2021 中闭包仅借用 age，仍可以移走 name。
    let get_age = || user.age;
    let name = user.name;
    let age = get_age();
    assert_eq!((name.as_str(), age), ("Alice", 30));
    println!("Moved name: {}, captured age: {}", name, age);
}
