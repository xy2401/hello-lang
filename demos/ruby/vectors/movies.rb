width = 2048
stride = 8 + width * 4
best = {}
count = 0
File.open('/dataset/movies.f32', 'rb') do |file|
  seed, _, *query = file.read(stride).unpack('V2e*')
  count += 1
  while (bytes = file.read(stride))
    raise 'Truncated record' unless bytes.bytesize == stride
    key, _, *values = bytes.unpack('V2e*')
    count += 1
    next if key == seed

    xy = xx = yy = 0.0
    values.each_with_index do |y, i|
      x = query[i]
      xy += x * y
      xx += x * x
      yy += y * y
    end
    score = (1 + xy / Math.sqrt(xx * yy)) / 2
    raise 'Invalid vector' unless score.finite?
    best[key] = [best.fetch(key, -1), score].max
  end
end
puts "#{count} #{best.size + 1}"
best.sort_by { |key, score| [-score, key] }.first(5).each do |key, score|
  printf "%d %.9f\n", key, score
end
