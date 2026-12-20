import assert from 'node:assert/strict';

// 每项对应程序的一行结果。忽略 DSA 示例的首行标题，保留顺序、个数和各字段的值。
// 只对随 JVM、运行时补丁、分配器或随机种子变化的字段使用有边界的匹配。
const basic = (name, skills) => [
  'Language: ' + name, 'Status: Active Worker', 'Skills: ' + skills,
  'Calculated Bonus: $850.05', 'Person Info: Alice (25 years old)',
];
const v8 = /^V8: \d+\.\d+\.\d+\.\d+(?:-node\.\d+)?$/;
const sorted = 'Sorted: [11, 12, 22, 25, 64]';
const search = 'Search 30: true, 99: false';
const knapsack = 'Max Knapsack Value: 7';
const expected = {
  'java/BasicDemo.java': basic('Java', 'OOP Concurrency JVM'),
  'cpp/basic_demo.cpp': basic('C++', 'RAII Pointers Templates'),
  'go/basic_demo.go': basic('Go', 'Goroutines Channels Interfaces'),
  'rust/basic_demo.rs': basic('Rust', 'Ownership Borrow Checker Cargo'),
  'php/basic_demo.php': basic('PHP', 'Composer Laravel OpCache'),
  'ruby/basic_demo.rb': basic('Ruby', 'Rails Blocks Metaprogramming'),
  'csharp/BasicDemo.cs': basic('C#', 'LINQ ASP.NET Core Entity Framework'),
  'python/basic_demo.py': basic('Python', 'Dynamic Typing List Comprehension GIL'),
  'kotlin/basic_demo.kt': basic('Kotlin', 'Coroutines Null Safety Extension Functions'),
  'kotlin/kotlin2_demo.kt': ['Kotlin 2.0 Runtime Output:', 'User: Alice (ID: 101) -> Active since 2026-08-05'],
  'kotlin/dsa/linear/DynamicArrayDemo.kt': ['Kotlin List: [10, 20, 30], Deque: [first, last]'],
  'kotlin/dsa/sorting/QuickSortDemo.kt': [sorted],
  'kotlin/dsa/dp/KnapsackDemo.kt': [knapsack],

  'js/typescript_demo.ts': ['TypeScript 5.x Type System Result:', 'User: TypeScript Developer (Architect)'],
  'typescript/dsa/linear/dynamic_array.ts': ['TypeScript Array elements: [10,20,30]'],
  'typescript/dsa/sorting/quick_sort.ts': ['Sorted result: [11,12,22,25,64]'],

  'lisp/basic_demo.lisp': ['family=Common Lisp', 'reader=(+ 2 3)', 'evaluator=5', 'macro=code-is-data'],
  'lisp/common_lisp_demo.lisp': ['clos=Ada:42', 'restart=7', 'package=COMMON-LISP-USER'],
  'lisp/dsa/linear/dynamic_array.lisp': ['Vector length: 3, elements: 10 20 30'],
  'lisp/dsa/sorting/quick_sort.lisp': ['Sorted list: (11 12 22 25 64)'],
  'lisp/clojure_demo.clj': [
    'persistent={:language "Clojure", :runtime "JVM"}', 'atom=2', 'sequence=[1 9 25]', 'interop=JVM',
  ],
  'lisp/scheme_demo.scm': ['tail-sum=15', 'macro=hygienic-macro', 'lexical-scope=15'],
  'lisp/racket_demo.rkt': ['lang=racket', 'struct=#(struct:point 3 4)', 'contract=25', 'syntax-object=#t'],

  'lua/basic_demo.lua': ['table=user:Ada', 'closure=12,15', 'module=integer'],
  'lua/lua55_demo.lua': ['global=Lua 5.5', 'named-varargs=alpha,beta,gamma', 'previous-gc-mode=incremental'],
  'lua/dsa/linear/dynamic_array.lua': ['Lua Table len=2, elements=[10, 20]'],
  'lua/dsa/sorting/quick_sort.lua': ['Sorted: 11, 12, 22, 25, 64'],
  'lua/dsa/dp/knapsack.lua': ['Max Knapsack Value for W=5: 7'],

  'java/dsa/linear/DynamicArrayDemo.java': ['Java ArrayList size=3, sum=60'],
  'java/dsa/linear/LinkedListDemo.java': ['Java LinkedList elements: [first, last]'],
  'java/dsa/trees/HeapDemo.java': ['Extracted: [15, 30, 50]'],
  'java/dsa/trees/BstDemo.java': [search],
  'java/dsa/graphs/BfsDemo.java': ['BFS Traversal Order: [0, 1, 2, 3, 4]'],
  'java/dsa/sorting/QuickSortDemo.java': [sorted],
  'java/dsa/search/BinarySearchDemo.java': ['Binary search index for 30: 2'],
  'java/dsa/dp/KnapsackDemo.java': [knapsack],

  'java/jdk8/JEP126_Lambda.java': [
    'Lambda Math Operation (10 + 5) = 15', 'Filtered names starting with A: [ALICE, ALEX]',
  ],
  'java/jdk8/MethodReferenceDemo.java': ['Unbound Method Ref: World', 'Sorted via Method Ref: [alice, bob, charlie]'],
  'java/jdk8/DefaultMethodsDemo.java': ['Brand from default method: Generic Vehicle', 'Wheel count from static method: 4'],
  'java/jdk8/JEP107_Streams.java': [
    'Stream Pipeline:', 'Parallel Stream Sum: 220', 'Collector Map: {EVEN=[2, 4, 6, 8, 10], ODD=[1, 3, 5, 7, 9]}',
  ],
  'java/jdk8/OptionalDemo.java': ['Optional Processed Name: DEFAULT_GUEST'],
  'java/jdk8/JEP122_Metaspace.java': [
    'Memory pool: Metaspace', /^Used bytes: [1-9]\d*$/, /^Committed bytes: [1-9]\d*$/, /^Max bytes: (?:undefined|[1-9]\d*)$/,
  ],
  'java/jdk8/JEP180_HashMapTree.java': [
    'Colliding keys: 32', 'Lookup sum: 496', 'Entry class: java.util.HashMap$TreeNode',
  ],
  'java/jdk8/JEP155_CompletableFuture.java': ['LongAdder sum: 4000', 'Optimistic stamp valid before/after write: true/false'],
  'java/jdk8/JEP150_DateTime.java': ['UTC: 2024-02-29T15:30:00Z', 'Tokyo: 2024-03-01T00:30+09:00[Asia/Tokyo]', 'Period: P12Y'],
  'java/jdk8/JEP174_Nashorn.java': ['Engine: Oracle Nashorn', 'JS result: 42'],
  'java/jdk8/JEP135_Base64.java': ['Base64 Encoded: SGVsbG8gSmF2YSA4IEJhc2U2NA==', 'Base64 Decoded: Hello Java 8 Base64'],

  'java/jdk11/JEP323_VarLambda.java': [
    'Var in Lambda with Annotations:', 'BiFunction: (@Deprecated var a, var b) -> a + " " + b', 'Result: Hello JDK 11',
  ],
  'java/jdk11/JEP321_HttpClient.java': ['Protocol: HTTP_1_1', 'Status: 200', 'Body: GET /hello'],
  'java/jdk11/SingleFileApp.java': ['Arguments: [10, 20, 30]', 'Sum: 60'],
  'java/jdk11/ZGCDemo.java': ['UseZGC: true', 'Collectors: ZGC'],
  'java/jdk11/StringFilesDemo.java': [
    'String API Enhancements:', '" ".isBlank(): true', '"A\\nB\\nC".lines(): [A, B, C]',
    '"  hello  ".strip(): "hello"', 'Read back: Hello JDK 11 Files.writeString',
  ],

  'java/jdk17/JEP395_Records.java': [
    'Record UserRecord[id=101, username=Alice, role=ADMIN]', 'Equals check: true', 'Accessor role(): ADMIN',
  ],
  'java/jdk17/JEP409_SealedClasses.java': [
    'Sealed: true', 'Permitted: [Circle, Rectangle]', 'Circle area: 78.53981633974483', 'Rectangle area: 12.0',
  ],
  'java/jdk17/JEP378_TextBlocks.java': [
    'Multi-line Text Block JSON:', '{', '  "status": "success",', '  "code": 200,',
    '  "message": "Hello Multi-line Text Block"', '}',
  ],
  'java/jdk17/JEP394_PatternInstanceOf.java': ['Pattern Matching instanceof:', 'if (obj instanceof String s) -> s.length(): 24'],
  'java/jdk17/JEP356_RandomGenerators.java': ['Generator: L128X128MixRandom', /^Generated pseudo-random int: [1-9]\d{0,2}$/],

  'java/jdk21/JEP444_VirtualThreads.java': ['Completed virtual tasks: 1000', 'Sum: 500500'],
  'java/jdk21/JEP431_SequencedCollections.java': [
    'SequencedCollection Operations:', 'First Element: Alpha', 'Last Element: Omega', 'Reversed View: [Omega, Gamma, Beta, Alpha]',
  ],
  'java/jdk21/JEP440_RecordPatterns.java': [
    'Deconstructed Record Pattern:', 'Rectangle TopLeft(0,0), BottomRight(100,200)', 'Calculated Area = 20000',
  ],
  'java/jdk21/JEP441_SwitchPattern.java': [
    'Pattern Matching for switch with Guard when:', 'Long string matched: Hello JDK 21 Switch Pattern',
  ],
  'java/jdk21/JEP439_GenerationalZGC.java': [
    'UseZGC: true', 'ZGenerational: true',
    'Collectors: ZGC Major Cycles, ZGC Major Pauses, ZGC Minor Cycles, ZGC Minor Pauses',
  ],

  'java/jdk25/JEP512_InstanceMain.java': ['Instance class: JEP512_InstanceMain', 'square(7): 49'],
  'java/jdk25/JEP513_FlexibleConstructor.java': ['Validated value before super(): 1', 'Flexible Constructor Body executed! val = 1'],
  'java/jdk25/JEP507_PrimitivePatterns.java': ['Primitive Types in Pattern Matching:', 'switch(val = 42) -> byte 42'],
  'java/jdk25/JEP506_ScopedValues.java': ['Outer: Alice', 'Inner: Bob', 'Restored: Alice', 'Bound after scope: false'],
  'java/jdk25/JEP519_CompactObjectHeaders.java': ['UseCompactObjectHeaders: true', 'Option origin: VM_CREATION'],
  'java/jdk25/JEP521_GenerationalShenandoah.java': [
    'UseShenandoahGC: true', 'ShenandoahGCMode: generational', 'Collectors: Shenandoah Cycles, Shenandoah Pauses',
  ],

  'js/node14_demo.js': [/^Report Node: v14\.\d+\.\d+$/, v8, 'Async contexts: A,B'],
  'js/node16_demo.js': [v8, 'Match indices: 5 9', 'Extracted ID: 2048'],
  'js/node18_demo.js': ['Fetch status: 200', 'Stream: ReadableStream', 'Blob bytes: 12', 'Text: hello stream'],
  'js/node20_demo.js': ['Mock calls: 1', 'URL host: example.com:8080', 'Permission flag recognized: true', 'Running as SEA: false'],
  'js/node22_demo.js': ['WebSocket type: function', v8, 'require(ESM) square(7): 49', 'Groups prod/dev: 2 1'],
  'javascript/dsa/linear/dynamic_array.js': ['Array: [10,20]', 'Deque: ["front","center","back"]'],
  'javascript/dsa/trees/bst.js': ['Search 30: true 99: false'],
  'javascript/dsa/sorting/quick_sort.js': ['Sorted: [11,12,22,25,64]'],
  'javascript/dsa/dp/knapsack.js': ['Max Knapsack Value for W=5: 7'],

  'cpp/dsa/linear/dynamic_array.c': ['DynamicArray size=3, cap=4, elements=[10, 20, 30]'],
  'cpp/dsa/linear/linked_list.c': ['List traversal: 10 -> 20 -> 30 -> NULL'],
  'cpp/dsa/linear/stack.c': ['Popped: 200, 100, empty=1'],
  'cpp/dsa/trees/bst.c': ['Search 30: 1, 99: 0'],
  'cpp/dsa/linear/dynamic_array.cpp': ['Sizes: 4, 3, custom capacity: 4', 'CustomVector elements: Hello, DataStructures, C++20'],
  'cpp/dsa/linear/linked_list.cpp': ['Front values: 5, Hello'],
  'cpp/dsa/linear/queue.cpp': ['Queue after pop: second, size=2', 'Deque ends: 0, 4'],
  'cpp/dsa/trees/binary_tree.cpp': ['Inorder traversal: 1, 2, 3'],
  'cpp/dsa/trees/heap.cpp': ['Max before/after pop: 50, 30, min: 10'],
  'cpp/dsa/graphs/bfs_dfs.cpp': ['BFS: 0 1 2 3 4'],
  'cpp/dsa/graphs/dijkstra.cpp': ['Shortest path to node 3: 4'],
  'cpp/dsa/graphs/union_find.cpp': ['Connected 0-2: true, 0-3: false'],
  'cpp/dsa/sorting/quick_sort.cpp': ['Sorted result: 11 12 22 25 64'],
  'cpp/dsa/search/binary_search.cpp': ['Target 20 range count: 3'],
  'cpp/dsa/dp/knapsack.cpp': ['Max knapsack value for W=5: 7'],
  'cpp/cpp11_demo.cpp': ['C++11 Auto & Lambda Demo:', 'Calculated Factorial(5) = 120', 'Vector elements: 1 2 3 4 5'],
  'cpp/cpp20_demo.cpp': ['C++20 Concepts Demo:', 'Add(10, 20) = 30 [Integral]', 'Add(3.14, 2.71) = 5.85 [FloatingPoint]'],
  'cpp/cpp23_demo.cpp': ['Parsed value: 42.5', 'Rejected 42px: trailing characters'],

  'python/dsa/linear/dynamic_array.py': ["Python list: [10, 20], deque: ['front', 'middle', 'back']"],
  'python/dsa/trees/heap.py': ['Extracted: [15, 30, 50]'],
  'python/dsa/sorting/quick_sort.py': ['Sorted data: [11, 12, 22, 25, 64]'],
  'python/walrus_demo.py': [
    'Chunk length: 11, content: Hello World', 'Chunk length: 10, content: Py3.8 Demo', 'Processed 2 chunks successfully.',
  ],
  'python/positional_only_demo.py': ['Positional-Only Args (/):', 'pow_custom(2, 8) = 256', 'Keyword call: TypeError'],
  'python/match_demo.py': ['Command: Move(x=10, y=20) -> Moving to (10, 20)', 'Command: Quit -> Quitting application'],
  'python/union_type_demo.py': ['Matches int | str: [True, True, False]', 'Squares: 100 6.25'],
  'python/type_param_demo.py': ['Generic Stack[int]: [10, 20, 30]', 'Popped: 30', 'Popped type: int'],
  'python/fstring_demo.py': ["User: 'Alice', List: a, b"],

  'php/dsa/linear/dynamic_array.php': ['Array: 10, 20, 30', 'List: head, tail'],
  'php/dsa/trees/heap.php': ['Extracted: Task High, Task Mid, Task Low'],
  'php/dsa/sorting/quick_sort.php': ['Sorted: 11, 12, 22, 25, 64'],
  'php/dsa/dp/knapsack.php': [knapsack],
  'php/php8_demo.php': [/^PHP Version: 8\.3\.\d+$/, 'User: Alice (ID: 101)', 'Status: active -> Server is running normally'],

  'ruby/dsa/linear/dynamic_array.rb': ['Ruby Array: [10, 20], Deque: ["front", "center", "back"]'],
  'ruby/dsa/sorting/quick_sort.rb': [sorted],
  'ruby/dsa/dp/knapsack.rb': [knapsack],
  'ruby/ruby3_demo.rb': [
    /^Ruby Version: 3\.3\.\d+$/, /^YJIT Enabled: (?:true|false|unavailable)$/, 'User: Alice (ID: 101) -> Full Administrator',
  ],

  'go/dsa/linear/dynamic_array.go': [/^Slice len=3, cap=(?:[3-9]|[1-9]\d+), elements=\[10 20 30\]$/],
  'go/dsa/trees/bst.go': [search],
  'go/dsa/sorting/quick_sort.go': ['Sorted: [11 12 22 25 64]'],
  'go/generics_demo.go': [
    'Go 1.18+ Generics Demo:', 'Sum Ints: 60', 'Sum Floats: 9.99', 'Generic Map Keys: [go java rust]',
  ],
  'go/loop_scope_demo.go': ['Captured values: [a b c]', 'Range over 5: [0 1 2 3 4]'],

  'rust/dsa/linear/dynamic_array.rs': ['Rust Vec len=2, sum=30'],
  'rust/dsa/trees/heap.rs': ['Extracted: [50, 30, 15]'],
  'rust/dsa/sorting/quick_sort.rs': [sorted],
  'rust/dsa/dp/knapsack.rs': ['Knapsack result: 7'],
  'rust/async_demo.rs': ['Async sum: 60', 'After push: [10, 20, 30, 60]'],
  'rust/ownership_demo.rs': [
    'Rust Ownership & Borrowing Demo:', 'Borrowed string length: 16', 'Mutated string: Hello, Rust 2021 World!',
    'Moved name: Alice, captured age: 30',
  ],

  'csharp/dsa/linear/DynamicArrayDemo.cs': ['C# List size=2, sum=30'],
  'csharp/dsa/trees/HeapDemo.cs': ['Dequeued: High Priority, Medium Priority, Low Priority'],
  'csharp/dsa/sorting/QuickSortDemo.cs': ['Sorted: 11, 12, 22, 25, 64'],
  'csharp/dsa/dp/KnapsackDemo.cs': ['Max Value: 7'],
  'csharp/dotnet8_demo.cs': [
    /^\.NET Version: 8\.0\.\d+$/, 'User: Alice (Role: Admin) -> Full Access Granted', 'Collection Expression count: 5, roles count: 3',
  ],
};

export function outputCheck(file) {
  const values = expected[file];
  if (!values) return null;
  return stdout => {
    const lines = stdout.trimEnd().split(/\r?\n/).map(line => line.trimEnd());
    if (file.includes('/dsa/') && /^=== .+ ===$/.test(lines[0])) lines.shift();
    const message = '程序结果不符 ' + file;
    assert.equal(lines.length, values.length, message + '（结果行数）');
    values.forEach((value, i) => {
      const detail = message + '（第 ' + (i + 1) + ' 行）';
      if (value instanceof RegExp) assert.match(lines[i], value, detail);
      else assert.equal(lines[i], value, detail);
    });
    if (file === 'java/jdk8/JEP122_Metaspace.java') {
      const [used, committed, max] = lines.slice(1).map(line => line.split(': ')[1]);
      assert(+used <= +committed && (max === 'undefined' || +committed <= +max), message);
    }
  };
}
