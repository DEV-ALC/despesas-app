# Imagem do android-builder: JDK 21 (exigido pelo Capacitor 8) + Android SDK 36 + Node LTS.
FROM node:26.13.0-trixie-slim AS node

FROM eclipse-temurin:21.0.13_9-jdk-noble

ARG CMDLINE_TOOLS_VERSION=16111833
ARG ANDROID_PLATFORM=android-36
ARG ANDROID_BUILD_TOOLS=35.0.0

ENV ANDROID_HOME=/opt/android-sdk \
    ANDROID_SDK_ROOT=/opt/android-sdk \
    HOME=/tmp/home \
    HUSKY=0 \
    ANDROID_USER_HOME=/tmp/home/.android \
    GRADLE_USER_HOME=/cache/gradle \
    YARN_CACHE_FOLDER=/tmp/home/.yarn-cache \
    npm_config_update_notifier=false
ENV PATH=${PATH}:${ANDROID_HOME}/cmdline-tools/latest/bin:${ANDROID_HOME}/platform-tools

# Node e Yarn na mesma versão da imagem de desenvolvimento (o volume de node_modules é compartilhado).
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -s ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx

RUN apt-get update \
    && apt-get install -y --no-install-recommends unzip curl libatomic1 \
    && rm -rf /var/lib/apt/lists/*

RUN npm install -g yarn@1.22.22

RUN mkdir -p ${ANDROID_HOME}/cmdline-tools \
    && curl -fsSL -o /tmp/cmdline-tools.zip \
       https://dl.google.com/android/repository/commandlinetools-linux-${CMDLINE_TOOLS_VERSION}_latest.zip \
    && unzip -q /tmp/cmdline-tools.zip -d ${ANDROID_HOME}/cmdline-tools \
    && mv ${ANDROID_HOME}/cmdline-tools/cmdline-tools ${ANDROID_HOME}/cmdline-tools/latest \
    && rm /tmp/cmdline-tools.zip \
    && yes | sdkmanager --licenses > /dev/null \
    && sdkmanager "platform-tools" "platforms;${ANDROID_PLATFORM}" "build-tools;${ANDROID_BUILD_TOOLS}" > /dev/null

# SDK, cache do Gradle e HOME graváveis pelo UID do host (o Gradle baixa componentes extras sob demanda).
RUN mkdir -p /tmp/home/.yarn-cache /cache/gradle /workspace/node_modules /workspace/output \
    && chmod -R a+rwX ${ANDROID_HOME} /tmp/home /cache /workspace

COPY ci/docker/android-build.sh /usr/local/bin/android-build.sh
RUN chmod +x /usr/local/bin/android-build.sh

WORKDIR /workspace
CMD ["android-build.sh"]
