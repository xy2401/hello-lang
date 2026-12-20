# Python 3.10 PEP 604 Union Operator (X | Y)
def square(val: int | float) -> int | float:
    return val ** 2

samples = [10, "10", 2.5]
matches = [isinstance(value, int | str) for value in samples]
assert matches == [True, True, False]
print("Matches int | str:", matches)
print("Squares:", square(10), square(2.5))
