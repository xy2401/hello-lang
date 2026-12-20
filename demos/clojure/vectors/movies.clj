(import '(java.io File)
        '(java.nio ByteBuffer ByteOrder)
        '(java.nio.file Files))

(defn score [^doubles q ^ByteBuffer data]
  (loop [i 0 xy 0.0 xx 0.0 yy 0.0]
    (if (< i (alength q))
      (let [x (aget q i) y (double (.getFloat data))]
        (recur (inc i) (+ xy (* x y)) (+ xx (* x x)) (+ yy (* y y))))
      (let [s (/ (+ 1.0 (/ xy (Math/sqrt (* xx yy)))) 2.0)]
        (assert (Double/isFinite s))
        s))))

(let [data (-> (File. "/dataset/movies.f32") .toPath Files/readAllBytes
               ByteBuffer/wrap (.order ByteOrder/LITTLE_ENDIAN))
      seed (.getInt data)
      _ (.getInt data)
      q (double-array (repeatedly 2048 #(.getFloat data)))]
  (loop [rows 1 best {}]
    (if (.hasRemaining data)
      (let [id (.getInt data) year (.getInt data) s (score q data)]
        (recur (inc rows) (if (= id seed) best (update best id (fnil max -1.0) s))))
      (do
        (println rows (inc (count best)))
        (doseq [[id s] (take 5 (sort-by (fn [[id s]] [(- s) id]) best))]
          (println id s))))))
