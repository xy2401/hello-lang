use std::future::Future;
use std::sync::Arc;
use std::task::{Context, Poll, Wake, Waker};

struct ThreadWake(std::thread::Thread);

impl Wake for ThreadWake {
    fn wake(self: Arc<Self>) {
        self.0.unpark();
    }
}

fn block_on<F: Future>(future: F) -> F::Output {
    let waker = Waker::from(Arc::new(ThreadWake(std::thread::current())));
    let mut context = Context::from_waker(&waker);
    let mut future = Box::pin(future);

    loop {
        match future.as_mut().poll(&mut context) {
            Poll::Ready(value) => return value,
            Poll::Pending => std::thread::park(),
        }
    }
}

async fn sum(values: &[i32]) -> i32 {
    values.iter().sum()
}

async fn summarize() -> (i32, Vec<i32>) {
    let mut values = vec![10, 20, 30];
    let borrowed = &values;
    let total = sum(borrowed).await;
    // borrowed 最后一次使用后，可以重新可变借用 values。
    values.push(total);
    (total, values)
}

fn main() {
    let (total, values) = block_on(summarize());
    assert_eq!(total, 60);
    assert_eq!(values, [10, 20, 30, 60]);
    println!("Async sum: {}", total);
    println!("After push: {:?}", values);
}
