#include <algorithm>
#include <array>
#include <bit>
#include <cmath>
#include <cstdint>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <map>
#include <vector>

struct Movie { std::uint32_t key, year; std::array<float, 2048> v; };
static_assert(std::endian::native == std::endian::little && sizeof(Movie) == 8200);

double score(const Movie& a, const Movie& b) {
    double xy = 0, xx = 0, yy = 0;
    for (std::size_t j = 0; j < a.v.size(); ++j) {
        const double x = a.v[j], y = b.v[j];
        xy += x*y; xx += x*x; yy += y*y;
    }
    if (!(xx > 0 && yy > 0)) throw std::domain_error("Zero vector");
    return (1 + xy / std::sqrt(xx * yy)) / 2;
}

int main() {
    std::ifstream f("/dataset/movies.f32", std::ios::binary);
    Movie query, row;
    auto read = [&](Movie& x) { return bool(f.read(reinterpret_cast<char*>(&x), sizeof x)); };
    if (!read(query)) return 1;
    std::map<unsigned, double> best;
    std::size_t rows = 1;
    while (read(row)) {
        ++rows;
        if (row.key == query.key) continue;
        auto s = score(query, row);
        if (!std::isfinite(s)) return 2;
        auto [it, inserted] = best.emplace(row.key, s);
        if (!inserted) it->second = std::max(it->second, s);
    }
    if (!f.eof() || f.gcount() || best.size() < 5) return 3;
    std::vector<std::pair<unsigned, double>> ranked(best.begin(), best.end());
    std::partial_sort(ranked.begin(), ranked.begin() + 5, ranked.end(), [](auto a, auto b) {
        return a.second == b.second ? a.first < b.first : a.second > b.second;
    });
    std::cout << rows << ' ' << best.size() + 1 << '\n' << std::fixed << std::setprecision(9);
    for (int i = 0; i < 5; ++i)
        std::cout << ranked[i].first << ' ' << ranked[i].second << '\n';
}
