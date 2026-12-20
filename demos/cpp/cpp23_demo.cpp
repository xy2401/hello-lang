#include <charconv>
#include <expected>
#include <print>
#include <string_view>

std::expected<double, std::string_view> parse_number(std::string_view input) {
    double value;
    const auto end = input.data() + input.size();
    const auto [position, error] = std::from_chars(input.data(), end, value);
    if (error != std::errc{}) return std::unexpected("invalid number");
    if (position != end) return std::unexpected("trailing characters");
    return value;
}

int main() {
    const auto parsed = parse_number("42.5");
    const auto rejected = parse_number("42px");
    if (!parsed || *parsed != 42.5 || rejected || rejected.error() != "trailing characters") {
        return 1;
    }
    std::println("Parsed value: {:.1f}", *parsed);
    std::println("Rejected 42px: {}", rejected.error());
}
