const toolsURL = 'https://runno.dev/langs';

function report(status, done = false) {
  parent.postMessage({ type: 'terminal-status', status, done }, location.origin);
}

async function receive(event) {
  if (event.source !== parent || event.origin !== location.origin ||
      event.data?.type !== 'run-cpp' || typeof event.data.code !== 'string') return;
  window.removeEventListener('message', receive);
  let binaryURL;
  try {
    if (!crossOriginIsolated) throw new Error('Terminal isolation unavailable. Try preset input.');
    const { fetchWASIFS } = await import('@runno/runtime');
    const terminal = document.createElement('runno-terminal');
    document.body.append(terminal);
    const now = new Date();
    const fs = await fetchWASIFS(toolsURL + '/clang-fs.tar.gz');
    fs['/main.cpp'] = { path: '/main.cpp', mode: 'string', content: event.data.code,
      timestamps: { access: now, modification: now, change: now } };

    // Running the compiler and linker in the terminal exposes their diagnostics.
    // The runtime's combined prepare step otherwise discards both streams on failure.
    report('Compiling');
    const compiled = await terminal.run(toolsURL + '/clang.wasm', 'clang', fs, [
      '-cc1', '-std=c++17', '-emit-obj', '-disable-free', '-isysroot', '/sys',
      '-internal-isystem', '/sys/include/c++/v1', '-internal-isystem', '/sys/include',
      '-internal-isystem', '/sys/lib/clang/8.0.1/include', '-fcolor-diagnostics',
      '-O2', '-o', '/program.o', '-x', 'c++', '/main.cpp',
    ], {});
    if (compiled.resultType !== 'complete' || compiled.exitCode !== 0) {
      report('Compilation failed', true);
      return;
    }

    report('Linking');
    const linked = await terminal.run(toolsURL + '/wasm-ld.wasm', 'wasm-ld', compiled.fs, [
      '--no-threads', '--export-dynamic', '-z', 'stack-size=1048576', '-L/sys/lib/wasm32-wasi',
      '/sys/lib/wasm32-wasi/crt1.o', '/program.o', '-lc', '-lc++', '-lc++abi', '-o', '/program.wasm',
    ], {});
    if (linked.resultType !== 'complete' || linked.exitCode !== 0) {
      report('Linking failed', true);
      return;
    }

    binaryURL = URL.createObjectURL(new Blob([linked.fs['/program.wasm'].content], { type: 'application/wasm' }));
    report('Running');
    const result = await terminal.run(binaryURL, 'program', linked.fs, [], {});
    report(result.resultType === 'complete' ? 'Exit code ' + result.exitCode : result.error?.message || result.resultType, true);
  } catch (error) {
    report(error.message || 'Could not start the compiler.', true);
  } finally {
    if (binaryURL) URL.revokeObjectURL(binaryURL);
  }
}

window.addEventListener('message', receive);
