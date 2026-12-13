FROM node:20-slim

# Install Python 3 (AI Story Service), g++ (C++17 Seeded RNG) & rustc (Rust Core :4001)
RUN apt-get update && \
    apt-get install -y --no-install-recommends python3 g++ rustc && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy project files
COPY . .

# Clean Windows binaries, sync shared_data & compile C++17 RNG + Rust Core for Linux
RUN rm -f rng_cpp/engine.exe core_rust/target/release/dut_core.exe && \
    node scripts/render_build.js

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=10000
ENV PYTHON_PORT=4002
ENV RUST_PORT=4001
ENV PYTHONUNBUFFERED=1

EXPOSE 10000

CMD ["node", "gateway/server.js"]
