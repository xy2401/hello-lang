# Python 3.12 PEP 701 Formalized F-Strings
user = {"name": "Alice"}
items = ["a", "b"]

# PEP 701 允许在替换字段内复用外层引号。
message = f"User: {user["name"]!r}, List: {", ".join(items)}"
assert message == "User: 'Alice', List: a, b"
print(message)
