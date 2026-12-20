// 采集器与文档校验共用的示例清单，导入时不执行 Docker 命令。
export const demoConfigs = [
  // Independent movie ranking programs consume the same pinned float32 dataset.
  { lang: 'c', image: 'gcc:14', file: 'cpp/vectors/movies.c' },
  { lang: 'cpp', image: 'gcc:14', file: 'cpp/vectors/movies.cpp' },
  { lang: 'java', image: 'gradle:8.11.1-jdk21-alpine', version: '21', file: 'java/vectors/MovieVectors.java' },
  { lang: 'python', image: 'python:3.12-slim', file: 'python/vectors/movies.py' },
  { lang: 'rust', image: 'rust:1.75-alpine', file: 'rust/vectors/movies.rs' },
  { lang: 'go', image: 'golang:1.22-alpine', file: 'go/vectors/movies.go' },
  { lang: 'php', image: 'php:8.3-alpine', file: 'php/vectors/movies.php' },
  { lang: 'csharp', image: 'mcr.microsoft.com/dotnet/sdk:8.0-alpine', file: 'csharp/vectors/MovieVectors.cs' },
  { lang: 'ruby', image: 'ruby:3.3-alpine', file: 'ruby/vectors/movies.rb' },
  { lang: 'kotlin', image: 'gradle:8.11.1-jdk21-alpine', file: 'kotlin/vectors/MovieVectors.kt' },
  { lang: 'js', image: 'node:22-alpine', file: 'javascript/vectors/movies.js' },
  { lang: 'js', image: 'hello-lang-typescript:5.9.3-node20', file: 'typescript/vectors/movies.ts' },
  { lang: 'groovy', image: 'groovy:5.1.0-jdk21-alpine', file: 'groovy/vectors/Movies.groovy' },
  { lang: 'scala', image: 'sbtscala/scala-sbt:eclipse-temurin-alpine-25.0.4_7_1.13.0_3.3.8', file: 'scala/vectors/Movies.scala' },
  { lang: 'lua', image: 'nickblah/lua:5.5.1-bookworm', file: 'lua/vectors/movies.lua' },
  { lang: 'clojure', image: 'clojure:temurin-25-tools-deps-1.12.5.1664-bookworm-slim', file: 'clojure/vectors/movies.clj' },
  { lang: 'common-lisp', image: 'clfoundation/sbcl:2.6.8-bookworm-slim', file: 'lisp/vectors/movies.lisp' },
  { lang: 'scheme', image: 'xgqt/ci-alpine-guile:3.1.0.2025.02.19.21.03-alpine3.23.0', file: 'lisp/vectors/movies.scm' },
  { lang: 'racket', image: 'racket/racket:9.3', file: 'lisp/vectors/movies.rkt' },

  // Container demo definitions. Verification requires a matching capture.
  { lang: 'java', image: 'eclipse-temurin:21-jdk-alpine', file: 'java/BasicDemo.java' },
  { lang: 'python', image: 'python:3.12-slim', file: 'python/basic_demo.py' },
  { lang: 'cpp', image: 'gcc:13', file: 'cpp/basic_demo.cpp' },
  { lang: 'rust', image: 'rust:1.75-alpine', file: 'rust/basic_demo.rs' },
  { lang: 'go', image: 'golang:1.22-alpine', file: 'go/basic_demo.go' },
  { lang: 'php', image: 'php:8.3-alpine', file: 'php/basic_demo.php' },
  { lang: 'csharp', image: 'mcr.microsoft.com/dotnet/sdk:8.0-alpine', file: 'csharp/BasicDemo.cs' },
  { lang: 'ruby', image: 'ruby:3.3-alpine', file: 'ruby/basic_demo.rb' },
  { lang: 'kotlin', image: 'gradle:8.11.1-jdk21-alpine', file: 'kotlin/basic_demo.kt' },
  { lang: 'common-lisp', image: 'clfoundation/sbcl:2.6.8-bookworm-slim', file: 'lisp/basic_demo.lisp' },
  { lang: 'common-lisp', image: 'clfoundation/sbcl:2.6.8-bookworm-slim', file: 'lisp/common_lisp_demo.lisp' },
  { lang: 'scheme', image: 'xgqt/ci-alpine-guile:3.1.0.2025.02.19.21.03-alpine3.23.0', file: 'lisp/scheme_demo.scm' },
  { lang: 'clojure', image: 'clojure:temurin-25-tools-deps-1.12.5.1664-bookworm-slim', file: 'lisp/clojure_demo.clj' },
  { lang: 'racket', image: 'racket/racket:9.3', file: 'lisp/racket_demo.rkt' },
  { lang: 'lua', image: 'nickblah/lua:5.5.1-bookworm', file: 'lua/basic_demo.lua' },
  { lang: 'lua', image: 'nickblah/lua:5.5.1-bookworm', file: 'lua/lua55_demo.lua' },

  // DSA Multi-Language Suite
  { lang: 'c', image: 'gcc:13', file: 'cpp/dsa/linear/dynamic_array.c' },
  { lang: 'cpp', image: 'gcc:13', file: 'cpp/dsa/linear/dynamic_array.cpp' },
  { lang: 'c', image: 'gcc:13', file: 'cpp/dsa/linear/linked_list.c' },
  { lang: 'cpp', image: 'gcc:13', file: 'cpp/dsa/linear/linked_list.cpp' },
  { lang: 'c', image: 'gcc:13', file: 'cpp/dsa/linear/stack.c' },
  { lang: 'cpp', image: 'gcc:13', file: 'cpp/dsa/linear/queue.cpp' },
  { lang: 'c', image: 'gcc:13', file: 'cpp/dsa/trees/bst.c' },
  { lang: 'cpp', image: 'gcc:13', file: 'cpp/dsa/trees/binary_tree.cpp' },
  { lang: 'cpp', image: 'gcc:13', file: 'cpp/dsa/trees/heap.cpp' },
  { lang: 'cpp', image: 'gcc:13', file: 'cpp/dsa/graphs/bfs_dfs.cpp' },
  { lang: 'cpp', image: 'gcc:13', file: 'cpp/dsa/graphs/dijkstra.cpp' },
  { lang: 'cpp', image: 'gcc:13', file: 'cpp/dsa/graphs/union_find.cpp' },
  { lang: 'cpp', image: 'gcc:13', file: 'cpp/dsa/sorting/quick_sort.cpp' },
  { lang: 'cpp', image: 'gcc:13', file: 'cpp/dsa/search/binary_search.cpp' },
  { lang: 'cpp', image: 'gcc:13', file: 'cpp/dsa/dp/knapsack.cpp' },
  { lang: 'go', image: 'golang:1.22-alpine', file: 'go/dsa/linear/dynamic_array.go' },
  { lang: 'go', image: 'golang:1.22-alpine', file: 'go/dsa/trees/bst.go' },
  { lang: 'go', image: 'golang:1.22-alpine', file: 'go/dsa/sorting/quick_sort.go' },
  { lang: 'java', image: 'eclipse-temurin:21-jdk-alpine', file: 'java/dsa/linear/DynamicArrayDemo.java' },
  { lang: 'java', image: 'eclipse-temurin:21-jdk-alpine', file: 'java/dsa/linear/LinkedListDemo.java' },
  { lang: 'java', image: 'eclipse-temurin:21-jdk-alpine', file: 'java/dsa/trees/HeapDemo.java' },
  { lang: 'java', image: 'eclipse-temurin:21-jdk-alpine', file: 'java/dsa/trees/BstDemo.java' },
  { lang: 'java', image: 'eclipse-temurin:21-jdk-alpine', file: 'java/dsa/graphs/BfsDemo.java' },
  { lang: 'java', image: 'eclipse-temurin:21-jdk-alpine', file: 'java/dsa/sorting/QuickSortDemo.java' },
  { lang: 'java', image: 'eclipse-temurin:21-jdk-alpine', file: 'java/dsa/search/BinarySearchDemo.java' },
  { lang: 'java', image: 'eclipse-temurin:21-jdk-alpine', file: 'java/dsa/dp/KnapsackDemo.java' },
  { lang: 'python', image: 'python:3.12-slim', file: 'python/dsa/linear/dynamic_array.py' },
  { lang: 'python', image: 'python:3.12-slim', file: 'python/dsa/trees/heap.py' },
  { lang: 'python', image: 'python:3.12-slim', file: 'python/dsa/sorting/quick_sort.py' },
  { lang: 'rust', image: 'rust:1.75-alpine', file: 'rust/dsa/linear/dynamic_array.rs' },
  { lang: 'rust', image: 'rust:1.75-alpine', file: 'rust/dsa/trees/heap.rs' },
  { lang: 'rust', image: 'rust:1.75-alpine', file: 'rust/dsa/sorting/quick_sort.rs' },
  { lang: 'rust', image: 'rust:1.75-alpine', file: 'rust/dsa/dp/knapsack.rs' },
  { lang: 'js', image: 'hello-lang-typescript:5.9.3-node20', file: 'typescript/dsa/linear/dynamic_array.ts' },
  { lang: 'js', image: 'hello-lang-typescript:5.9.3-node20', file: 'typescript/dsa/sorting/quick_sort.ts' },
  { lang: 'js', image: 'node:22-alpine', file: 'javascript/dsa/linear/dynamic_array.js' },
  { lang: 'js', image: 'node:22-alpine', file: 'javascript/dsa/trees/bst.js' },
  { lang: 'js', image: 'node:22-alpine', file: 'javascript/dsa/sorting/quick_sort.js' },
  { lang: 'js', image: 'node:22-alpine', file: 'javascript/dsa/dp/knapsack.js' },
  { lang: 'csharp', image: 'mcr.microsoft.com/dotnet/sdk:8.0-alpine', file: 'csharp/dsa/linear/DynamicArrayDemo.cs' },
  { lang: 'csharp', image: 'mcr.microsoft.com/dotnet/sdk:8.0-alpine', file: 'csharp/dsa/trees/HeapDemo.cs' },
  { lang: 'csharp', image: 'mcr.microsoft.com/dotnet/sdk:8.0-alpine', file: 'csharp/dsa/sorting/QuickSortDemo.cs' },
  { lang: 'csharp', image: 'mcr.microsoft.com/dotnet/sdk:8.0-alpine', file: 'csharp/dsa/dp/KnapsackDemo.cs' },
  { lang: 'kotlin', image: 'gradle:8.11.1-jdk21-alpine', file: 'kotlin/dsa/linear/DynamicArrayDemo.kt' },
  { lang: 'kotlin', image: 'gradle:8.11.1-jdk21-alpine', file: 'kotlin/dsa/sorting/QuickSortDemo.kt' },
  { lang: 'kotlin', image: 'gradle:8.11.1-jdk21-alpine', file: 'kotlin/dsa/dp/KnapsackDemo.kt' },
  { lang: 'php', image: 'php:8.3-alpine', file: 'php/dsa/linear/dynamic_array.php' },
  { lang: 'php', image: 'php:8.3-alpine', file: 'php/dsa/trees/heap.php' },
  { lang: 'php', image: 'php:8.3-alpine', file: 'php/dsa/sorting/quick_sort.php' },
  { lang: 'php', image: 'php:8.3-alpine', file: 'php/dsa/dp/knapsack.php' },
  { lang: 'ruby', image: 'ruby:3.3-alpine', file: 'ruby/dsa/linear/dynamic_array.rb' },
  { lang: 'ruby', image: 'ruby:3.3-alpine', file: 'ruby/dsa/sorting/quick_sort.rb' },
  { lang: 'ruby', image: 'ruby:3.3-alpine', file: 'ruby/dsa/dp/knapsack.rb' },
  { lang: 'lua', image: 'nickblah/lua:5.5.1-bookworm', file: 'lua/dsa/linear/dynamic_array.lua' },
  { lang: 'lua', image: 'nickblah/lua:5.5.1-bookworm', file: 'lua/dsa/sorting/quick_sort.lua' },
  { lang: 'lua', image: 'nickblah/lua:5.5.1-bookworm', file: 'lua/dsa/dp/knapsack.lua' },
  { lang: 'common-lisp', image: 'clfoundation/sbcl:2.6.8-bookworm-slim', file: 'lisp/dsa/linear/dynamic_array.lisp' },
  { lang: 'common-lisp', image: 'clfoundation/sbcl:2.6.8-bookworm-slim', file: 'lisp/dsa/sorting/quick_sort.lisp' },

  // Java LTS Environment Demos
  { lang: 'java', image: 'eclipse-temurin:8-jdk-alpine', file: 'java/jdk8/env', probe: true },
  { lang: 'java', image: 'eclipse-temurin:11-jdk-alpine', file: 'java/jdk11/env', probe: true },
  { lang: 'java', image: 'eclipse-temurin:17-jdk-alpine', file: 'java/jdk17/env', probe: true },
  { lang: 'java', image: 'eclipse-temurin:21-jdk-alpine', file: 'java/jdk21/env', probe: true },
  { lang: 'java', image: 'eclipse-temurin:25-jdk-alpine', file: 'java/jdk25/env', probe: true },

  // Node.js LTS Environment Demos
  { lang: 'js', image: 'node:14-alpine', file: 'js/node14_env', probe: true },
  { lang: 'js', image: 'node:16-alpine', file: 'js/node16_env', probe: true },
  { lang: 'js', image: 'node:18-alpine', file: 'js/node18_env', probe: true },
  { lang: 'js', image: 'node:20-alpine', file: 'js/node20_env', probe: true },
  { lang: 'js', image: 'node:22-alpine', file: 'js/node22_env', probe: true },

  // Python Environment Demos
  { lang: 'python', image: 'python:3.10-slim', file: 'python/py310_env', probe: true },
  { lang: 'python', image: 'python:3.12-slim', file: 'python/py312_env', probe: true },

  // C++ Environment Demos
  { lang: 'cpp', image: 'gcc:13', file: 'cpp/gcc13_env', probe: true },
  { lang: 'cpp', image: 'gcc:14', file: 'cpp/gcc14_env', probe: true },

  // Rust Environment Demos
  { lang: 'rust', image: 'rust:1.75-alpine', file: 'rust/rust175_env', probe: true },

  // Go Environment Demos
  { lang: 'go', image: 'golang:1.22-alpine', file: 'go/go122_env', probe: true },

  // PHP Environment Demos
  { lang: 'php', image: 'php:8.3-alpine', file: 'php/env', probe: true },
  { lang: 'php', image: 'php:8.3-alpine', file: 'php/php8_demo.php' },

  // C# / .NET Environment Demos
  { lang: 'csharp', image: 'mcr.microsoft.com/dotnet/sdk:8.0-alpine', file: 'csharp/env', probe: true },
  { lang: 'csharp', image: 'mcr.microsoft.com/dotnet/sdk:8.0-alpine', file: 'csharp/dotnet8_demo.cs' },

  // Ruby Environment Demos
  { lang: 'ruby', image: 'ruby:3.3-alpine', file: 'ruby/env', probe: true },
  { lang: 'ruby', image: 'ruby:3.3-alpine', file: 'ruby/ruby3_demo.rb' },

  // Kotlin Environment Demos
  { lang: 'kotlin', image: 'gradle:8.11.1-jdk21-alpine', file: 'kotlin/env', probe: true },
  { lang: 'kotlin', image: 'gradle:8.11.1-jdk21-alpine', file: 'kotlin/kotlin2_demo.kt' },

  // JDK 8 Features
  { lang: 'java', image: 'eclipse-temurin:8-jdk-alpine', file: 'java/jdk8/JEP126_Lambda.java' },
  { lang: 'java', image: 'eclipse-temurin:8-jdk-alpine', file: 'java/jdk8/MethodReferenceDemo.java' },
  { lang: 'java', image: 'eclipse-temurin:8-jdk-alpine', file: 'java/jdk8/DefaultMethodsDemo.java' },
  { lang: 'java', image: 'eclipse-temurin:8-jdk-alpine', file: 'java/jdk8/JEP107_Streams.java' },
  { lang: 'java', image: 'eclipse-temurin:8-jdk-alpine', file: 'java/jdk8/OptionalDemo.java' },
  { lang: 'java', image: 'eclipse-temurin:8-jdk-alpine', file: 'java/jdk8/JEP122_Metaspace.java' },
  { lang: 'java', image: 'eclipse-temurin:8-jdk-alpine', file: 'java/jdk8/JEP180_HashMapTree.java' },
  { lang: 'java', image: 'eclipse-temurin:8-jdk-alpine', file: 'java/jdk8/JEP155_CompletableFuture.java' },
  { lang: 'java', image: 'eclipse-temurin:8-jdk-alpine', file: 'java/jdk8/JEP150_DateTime.java' },
  { lang: 'java', image: 'eclipse-temurin:8-jdk-alpine', file: 'java/jdk8/JEP174_Nashorn.java' },
  { lang: 'java', image: 'eclipse-temurin:8-jdk-alpine', file: 'java/jdk8/JEP135_Base64.java' },

  // JDK 11 Features
  { lang: 'java', image: 'eclipse-temurin:11-jdk-alpine', file: 'java/jdk11/JEP323_VarLambda.java' },
  { lang: 'java', image: 'eclipse-temurin:11-jdk-alpine', file: 'java/jdk11/JEP321_HttpClient.java' },
  { lang: 'java', image: 'eclipse-temurin:11-jdk-alpine', file: 'java/jdk11/SingleFileApp.java' },
  { lang: 'java', image: 'eclipse-temurin:11-jdk-alpine', file: 'java/jdk11/ZGCDemo.java' },
  { lang: 'java', image: 'eclipse-temurin:11-jdk-alpine', file: 'java/jdk11/StringFilesDemo.java' },

  // JDK 17 Features
  { lang: 'java', image: 'eclipse-temurin:17-jdk-alpine', file: 'java/jdk17/JEP395_Records.java' },
  { lang: 'java', image: 'eclipse-temurin:17-jdk-alpine', file: 'java/jdk17/JEP409_SealedClasses.java' },
  { lang: 'java', image: 'eclipse-temurin:17-jdk-alpine', file: 'java/jdk17/JEP378_TextBlocks.java' },
  { lang: 'java', image: 'eclipse-temurin:17-jdk-alpine', file: 'java/jdk17/JEP394_PatternInstanceOf.java' },
  { lang: 'java', image: 'eclipse-temurin:17-jdk-alpine', file: 'java/jdk17/JEP356_RandomGenerators.java' },

  // JDK 21 Features
  { lang: 'java', image: 'eclipse-temurin:21-jdk-alpine', file: 'java/jdk21/JEP444_VirtualThreads.java' },
  { lang: 'java', image: 'eclipse-temurin:21-jdk-alpine', file: 'java/jdk21/JEP431_SequencedCollections.java' },
  { lang: 'java', image: 'eclipse-temurin:21-jdk-alpine', file: 'java/jdk21/JEP440_RecordPatterns.java' },
  { lang: 'java', image: 'eclipse-temurin:21-jdk-alpine', file: 'java/jdk21/JEP441_SwitchPattern.java' },
  { lang: 'java', image: 'eclipse-temurin:21-jdk-alpine', file: 'java/jdk21/JEP439_GenerationalZGC.java' },

  // JDK 25 LTS Features
  { lang: 'java', image: 'eclipse-temurin:25-jdk-alpine', file: 'java/jdk25/JEP512_InstanceMain.java' },
  { lang: 'java', image: 'eclipse-temurin:25-jdk-alpine', file: 'java/jdk25/JEP513_FlexibleConstructor.java' },
  { lang: 'java', image: 'eclipse-temurin:25-jdk-alpine', file: 'java/jdk25/JEP507_PrimitivePatterns.java' },
  { lang: 'java', image: 'eclipse-temurin:25-jdk-alpine', file: 'java/jdk25/JEP506_ScopedValues.java' },
  { lang: 'java', image: 'eclipse-temurin:25-jdk-alpine', file: 'java/jdk25/JEP519_CompactObjectHeaders.java' },
  { lang: 'java', image: 'eclipse-temurin:25-jdk-alpine', file: 'java/jdk25/JEP521_GenerationalShenandoah.java' },

  // TypeScript requires compilation; browser JavaScript runs in the Live sandbox.
  { lang: 'js', image: 'hello-lang-typescript:5.9.3-node20', file: 'js/typescript_demo.ts' },

  // Node.js LTS Feature Demos
  { lang: 'js', image: 'node:14-alpine', file: 'js/node14_demo.js' },
  { lang: 'js', image: 'node:16-alpine', file: 'js/node16_demo.js' },
  { lang: 'js', image: 'node:18-alpine', file: 'js/node18_demo.js' },
  { lang: 'js', image: 'node:20-alpine', file: 'js/node20_demo.js' },
  { lang: 'js', image: 'node:22-alpine', file: 'js/node22_demo.js' },

  // Python / C++ / Rust / Go
  { lang: 'python', image: 'python:3.12-slim', file: 'python/walrus_demo.py' },
  { lang: 'python', image: 'python:3.12-slim', file: 'python/positional_only_demo.py' },
  { lang: 'python', image: 'python:3.10-slim', file: 'python/match_demo.py' },
  { lang: 'python', image: 'python:3.10-slim', file: 'python/union_type_demo.py' },
  { lang: 'python', image: 'python:3.12-slim', file: 'python/type_param_demo.py' },
  { lang: 'python', image: 'python:3.12-slim', file: 'python/fstring_demo.py' },
  { lang: 'cpp', image: 'gcc:13', file: 'cpp/cpp11_demo.cpp' },
  { lang: 'cpp', image: 'gcc:13', file: 'cpp/cpp20_demo.cpp' },
  { lang: 'cpp', image: 'gcc:14', file: 'cpp/cpp23_demo.cpp' },
  { lang: 'rust', image: 'rust:1.75-alpine', file: 'rust/async_demo.rs' },
  { lang: 'rust', image: 'rust:1.75-alpine', file: 'rust/ownership_demo.rs' },
  { lang: 'go', image: 'golang:1.22-alpine', file: 'go/generics_demo.go' },
  { lang: 'go', image: 'golang:1.22-alpine', file: 'go/loop_scope_demo.go' },
];

export const demosBySource = new Map(demoConfigs.map(conf => [`demos/${conf.file}`, conf]));

export function demoCommand(conf) {
  return 'npm run collect:examples -- --example demos/' + conf.file;
}
