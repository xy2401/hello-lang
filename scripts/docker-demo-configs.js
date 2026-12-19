// 采集器与文档校验共用的示例清单，导入时不执行 Docker 命令。
export const demoConfigs = [
  // Docker-verified runtime language basics (browser-native HTML/CSS/JS use Live previews)
  { lang: 'java', image: 'eclipse-temurin:21-jdk-alpine', file: 'java/BasicDemo.java' },
  { lang: 'python', image: 'python:3.12-slim', file: 'python/basic_demo.py' },
  { lang: 'cpp', image: 'gcc:13', file: 'cpp/basic_demo.cpp' },
  { lang: 'rust', image: 'rust:1.75-alpine', file: 'rust/basic_demo.rs' },
  { lang: 'go', image: 'golang:1.22-alpine', file: 'go/basic_demo.go' },
  { lang: 'php', image: 'php:8.3-alpine', file: 'php/basic_demo.php' },
  { lang: 'csharp', image: 'mcr.microsoft.com/dotnet/sdk:8.0-alpine', file: 'csharp/BasicDemo.cs' },
  { lang: 'ruby', image: 'ruby:3.3-alpine', file: 'ruby/basic_demo.rb' },
  { lang: 'kotlin', image: 'hello-lang-kotlin:2.0.10', file: 'kotlin/basic_demo.kt' },
  { lang: 'common-lisp', image: 'clfoundation/sbcl:2.6.8', file: 'lisp/basic_demo.lisp' },
  { lang: 'common-lisp', image: 'clfoundation/sbcl:2.6.8', file: 'lisp/common_lisp_demo.lisp' },
  { lang: 'scheme', image: 'hello-lang-guile:3.0.11', file: 'lisp/scheme_demo.scm' },
  { lang: 'clojure', image: 'hello-lang-clojure:1.12.5', file: 'lisp/clojure_demo.clj' },
  { lang: 'racket', image: 'hello-lang-racket:9.3', file: 'lisp/racket_demo.rkt' },
  { lang: 'lua', image: 'hello-lang-lua:5.5.1', file: 'lua/basic_demo.lua' },
  { lang: 'lua', image: 'hello-lang-lua:5.5.1', file: 'lua/lua55_demo.lua' },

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
  { lang: 'js', image: 'node:20-alpine', file: 'typescript/dsa/linear/dynamic_array.ts' },
  { lang: 'js', image: 'node:20-alpine', file: 'typescript/dsa/sorting/quick_sort.ts' },
  { lang: 'js', image: 'node:22-alpine', file: 'javascript/dsa/linear/dynamic_array.js' },
  { lang: 'js', image: 'node:22-alpine', file: 'javascript/dsa/trees/bst.js' },
  { lang: 'js', image: 'node:22-alpine', file: 'javascript/dsa/sorting/quick_sort.js' },
  { lang: 'js', image: 'node:22-alpine', file: 'javascript/dsa/dp/knapsack.js' },
  { lang: 'csharp', image: 'mcr.microsoft.com/dotnet/sdk:8.0-alpine', file: 'csharp/dsa/linear/DynamicArrayDemo.cs' },
  { lang: 'csharp', image: 'mcr.microsoft.com/dotnet/sdk:8.0-alpine', file: 'csharp/dsa/trees/HeapDemo.cs' },
  { lang: 'csharp', image: 'mcr.microsoft.com/dotnet/sdk:8.0-alpine', file: 'csharp/dsa/sorting/QuickSortDemo.cs' },
  { lang: 'csharp', image: 'mcr.microsoft.com/dotnet/sdk:8.0-alpine', file: 'csharp/dsa/dp/KnapsackDemo.cs' },
  { lang: 'kotlin', image: 'hello-lang-kotlin:2.0.10', file: 'kotlin/dsa/linear/DynamicArrayDemo.kt' },
  { lang: 'kotlin', image: 'hello-lang-kotlin:2.0.10', file: 'kotlin/dsa/sorting/QuickSortDemo.kt' },
  { lang: 'kotlin', image: 'hello-lang-kotlin:2.0.10', file: 'kotlin/dsa/dp/KnapsackDemo.kt' },
  { lang: 'php', image: 'php:8.3-alpine', file: 'php/dsa/linear/dynamic_array.php' },
  { lang: 'php', image: 'php:8.3-alpine', file: 'php/dsa/trees/heap.php' },
  { lang: 'php', image: 'php:8.3-alpine', file: 'php/dsa/sorting/quick_sort.php' },
  { lang: 'php', image: 'php:8.3-alpine', file: 'php/dsa/dp/knapsack.php' },
  { lang: 'ruby', image: 'ruby:3.3-alpine', file: 'ruby/dsa/linear/dynamic_array.rb' },
  { lang: 'ruby', image: 'ruby:3.3-alpine', file: 'ruby/dsa/sorting/quick_sort.rb' },
  { lang: 'ruby', image: 'ruby:3.3-alpine', file: 'ruby/dsa/dp/knapsack.rb' },
  { lang: 'lua', image: 'hello-lang-lua:5.5.1', file: 'lua/dsa/linear/dynamic_array.lua' },
  { lang: 'lua', image: 'hello-lang-lua:5.5.1', file: 'lua/dsa/sorting/quick_sort.lua' },
  { lang: 'lua', image: 'hello-lang-lua:5.5.1', file: 'lua/dsa/dp/knapsack.lua' },
  { lang: 'common-lisp', image: 'clfoundation/sbcl:2.6.8', file: 'lisp/dsa/linear/dynamic_array.lisp' },
  { lang: 'common-lisp', image: 'clfoundation/sbcl:2.6.8', file: 'lisp/dsa/sorting/quick_sort.lisp' },

  // Java LTS Environment Demos
  { lang: 'java', image: 'eclipse-temurin:8-jdk-alpine', file: 'java/jdk8/env', cmd: 'docker run --rm eclipse-temurin:8-jdk-alpine java -version 2>&1' },
  { lang: 'java', image: 'eclipse-temurin:11-jdk-alpine', file: 'java/jdk11/env', cmd: 'docker run --rm eclipse-temurin:11-jdk-alpine java -version 2>&1' },
  { lang: 'java', image: 'eclipse-temurin:17-jdk-alpine', file: 'java/jdk17/env', cmd: 'docker run --rm eclipse-temurin:17-jdk-alpine java -version 2>&1' },
  { lang: 'java', image: 'eclipse-temurin:21-jdk-alpine', file: 'java/jdk21/env', cmd: 'docker run --rm eclipse-temurin:21-jdk-alpine java -version 2>&1' },
  { lang: 'java', image: 'eclipse-temurin:25-jdk-alpine', file: 'java/jdk25/env', cmd: 'docker run --rm eclipse-temurin:25-jdk-alpine java -version 2>&1' },

  // Node.js LTS Environment Demos
  { lang: 'js', image: 'node:14-alpine', file: 'js/node14_env', cmd: 'docker run --rm node:14-alpine node -v' },
  { lang: 'js', image: 'node:16-alpine', file: 'js/node16_env', cmd: 'docker run --rm node:16-alpine node -v' },
  { lang: 'js', image: 'node:18-alpine', file: 'js/node18_env', cmd: 'docker run --rm node:18-alpine node -v' },
  { lang: 'js', image: 'node:20-alpine', file: 'js/node20_env', cmd: 'docker run --rm node:20-alpine node -v' },
  { lang: 'js', image: 'node:22-alpine', file: 'js/node22_env', cmd: 'docker run --rm node:22-alpine node -v' },

  // Python Environment Demos
  { lang: 'python', image: 'python:3.10-slim', file: 'python/py310_env', cmd: 'docker run --rm python:3.10-slim python --version' },
  { lang: 'python', image: 'python:3.12-slim', file: 'python/py312_env', cmd: 'docker run --rm python:3.12-slim python --version' },

  // C++ Environment Demos
  { lang: 'cpp', image: 'gcc:13', file: 'cpp/gcc13_env', cmd: 'docker run --rm gcc:13 gcc --version' },
  { lang: 'cpp', image: 'gcc:14', file: 'cpp/gcc14_env', cmd: 'docker run --rm gcc:14 gcc --version' },

  // Rust Environment Demos
  { lang: 'rust', image: 'rust:1.75-alpine', file: 'rust/rust175_env', cmd: 'docker run --rm rust:1.75-alpine rustc --version' },

  // Go Environment Demos
  { lang: 'go', image: 'golang:1.22-alpine', file: 'go/go122_env', cmd: 'docker run --rm golang:1.22-alpine go version' },

  // PHP Environment Demos
  { lang: 'php', image: 'php:8.3-alpine', file: 'php/env', cmd: 'docker run --rm php:8.3-alpine php -v' },
  { lang: 'php', image: 'php:8.3-alpine', file: 'php/php8_demo.php' },

  // C# / .NET Environment Demos
  { lang: 'csharp', image: 'mcr.microsoft.com/dotnet/sdk:8.0-alpine', file: 'csharp/env', cmd: 'docker run --rm mcr.microsoft.com/dotnet/sdk:8.0-alpine dotnet --version' },
  { lang: 'csharp', image: 'mcr.microsoft.com/dotnet/sdk:8.0-alpine', file: 'csharp/dotnet8_demo.cs' },

  // Ruby Environment Demos
  { lang: 'ruby', image: 'ruby:3.3-alpine', file: 'ruby/env', cmd: 'docker run --rm ruby:3.3-alpine ruby -v' },
  { lang: 'ruby', image: 'ruby:3.3-alpine', file: 'ruby/ruby3_demo.rb' },

  // Kotlin Environment Demos
  { lang: 'kotlin', image: 'hello-lang-kotlin:2.0.10', file: 'kotlin/env', cmd: 'docker run --rm hello-lang-kotlin:2.0.10 kotlinc -version 2>&1' },
  { lang: 'kotlin', image: 'hello-lang-kotlin:2.0.10', file: 'kotlin/kotlin2_demo.kt' },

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
  { lang: 'js', image: 'node:20-alpine', file: 'js/typescript_demo.ts' },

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

export function demoCommand(conf, rootDir) {
  if (conf.cmd) return conf.cmd;
  const parts = conf.file.split('/');
  const fileName = parts.pop();
  const dirRelative = 'demos/' + parts.join('/');
  const className = fileName.replace('.java', '');
  const mount = `-v "${rootDir}:/app:ro" -w "/app/${dirRelative}"`;
  let command = '';

  if (conf.lang === 'java') {
    const preview = conf.file.includes('jdk25') ? '--enable-preview --source 25' : '';
    const runPreview = conf.file.includes('jdk25') ? '--enable-preview' : '';
    command = `docker run --rm ${mount} ${conf.image} sh -c "mkdir -p /tmp/classes && javac ${preview} -d /tmp/classes ${fileName} && java ${runPreview} -cp /tmp/classes ${className}"`;
  } else if (conf.lang === 'python') {
    command = `docker run --rm ${mount} ${conf.image} python ${fileName}`;
  } else if (conf.lang === 'js') {
    command = fileName.endsWith('.ts')
      ? `docker run --rm ${mount} ${conf.image} sh -c "/app/node_modules/.bin/tsc --target ES2020 --module commonjs --outDir /tmp/ts ${fileName} && node /tmp/ts/${fileName.replace('.ts', '.js')}"`
      : `docker run --rm ${mount} ${conf.image} node ${fileName}`;
  } else if (conf.lang === 'cpp') {
    const standard = fileName.includes('cpp11') ? 'c++11' : fileName.includes('cpp23') ? 'c++23' : 'c++20';
    command = `docker run --rm ${mount} ${conf.image} sh -c "g++ -std=${standard} ${fileName} -o /tmp/demo && /tmp/demo"`;
  } else if (conf.lang === 'c') {
    command = `docker run --rm ${mount} ${conf.image} sh -c "gcc -std=c11 -Wall -Wextra -Wpedantic ${fileName} -o /tmp/demo && /tmp/demo"`;
  } else if (conf.lang === 'rust') {
    const edition = fileName.includes('async') ? '2018' : '2021';
    command = `docker run --rm ${mount} ${conf.image} sh -c "rustc --edition ${edition} ${fileName} -o /tmp/demo && /tmp/demo"`;
  } else if (conf.lang === 'go') {
    command = `docker run --rm ${mount} ${conf.image} go run ${fileName}`;
  } else if (conf.lang === 'php') {
    command = `docker run --rm ${mount} ${conf.image} php ${fileName}`;
  } else if (conf.lang === 'ruby') {
    command = `docker run --rm ${mount} ${conf.image} ruby ${fileName}`;
  } else if (conf.lang === 'csharp') {
    command = `docker run --rm ${mount} ${conf.image} sh -c "mkdir -p /tmp/demo && cp ${fileName} /tmp/demo/Program.cs && cp /app/scripts/csharp-demo.csproj /tmp/demo/Demo.csproj && dotnet run --project /tmp/demo/Demo.csproj"`;
  } else if (conf.lang === 'kotlin') {
    command = `docker run --rm ${mount} ${conf.image} sh -c "kotlinc ${fileName} -include-runtime -d /tmp/demo.jar && java -jar /tmp/demo.jar"`;
  } else if (conf.lang === 'common-lisp') {
    command = `docker run --rm ${mount} ${conf.image} sbcl --script ${fileName}`;
  } else if (conf.lang === 'scheme') {
    command = `docker run --rm ${mount} ${conf.image} guile -s ${fileName}`;
  } else if (conf.lang === 'clojure') {
    command = `docker run --rm ${mount} ${conf.image} clojure -M ${fileName}`;
  } else if (conf.lang === 'racket') {
    command = `docker run --rm ${mount} ${conf.image} racket ${fileName}`;
  } else if (conf.lang === 'lua') {
    command = `docker run --rm ${mount} ${conf.image} lua ${fileName}`;
  }

  if (!command) throw new Error(`未配置 ${conf.lang} 的执行器`);
  return command;
}
