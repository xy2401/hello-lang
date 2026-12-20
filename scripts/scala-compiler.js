// Use just the Scala 3 compiler closure already bundled in the pinned sbt image.
export const scalaClasspath = [
  'cache=/home/sbtuser/.cache/coursier',
  'cp=$(find "$cache" -type f -name "*.jar" | grep -E "/(scala3-.*-3\\.3\\.8|scala-library-2\\.13\\.[0-9]+|scala-asm-.*|tasty-core_3-3\\.3\\.8|compiler-interface-1\\.10\\.7|util-interface-.*|jline-.*-3\\.29\\.0)\\.jar$" | sort | paste -sd:)',
].join('\n');
