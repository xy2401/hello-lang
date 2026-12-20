#lang racket
(define stride 8200)
(define (key b) (integer-bytes->integer b #f #f 0 4))
(define (at b p) (floating-point-bytes->real b #f p (+ p 4)))

(define (score query row)
  (define-values (dot xx yy)
    (for/fold ([xy 0.0] [xx 0.0] [yy 0.0]) ([i (in-range 8 stride 4)])
      (define x (at query i))
      (define y (at row i))
      (values (+ xy (* x y)) (+ xx (* x x)) (+ yy (* y y)))))
  (unless (and (> xx 0) (> yy 0)) (error "zero vector"))
  (/ (+ 1 (/ dot (sqrt (* xx yy)))) 2))

(define (better? a b)
  (if (= (cdr a) (cdr b)) (< (car a) (car b)) (> (cdr a) (cdr b))))

(call-with-input-file "/dataset/movies.f32"
  (lambda (in)
    (define q (read-bytes stride in))
    (define best (make-hash))
    (define rows
      (for/sum ([row (in-producer (lambda () (read-bytes stride in)) eof)])
        (unless (= (bytes-length row) stride) (error "truncated row"))
        (define k (key row))
        (unless (= k (key q))
          (hash-update! best k (lambda (old) (max old (score q row))) -1.0))
        1))
    (printf "~a ~a~n" (add1 rows) (add1 (hash-count best)))
    (for ([p (take (sort (hash->list best) better?) 5)])
      (printf "~a ~a~n" (car p) (cdr p)))))
