# Context: hello-lang/node_modules/typescript (the exact package from package-lock.json).
ARG NODE_IMAGE
FROM ${NODE_IMAGE}
COPY . /opt/typescript/
RUN test "$(node -p 'require("/opt/typescript/package.json").version')" = 5.9.3 \
 && ln -s /opt/typescript/bin/tsc /usr/local/bin/tsc \
 && chmod +x /opt/typescript/bin/tsc \
 && tsc --version
