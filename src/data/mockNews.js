export const MOCK_NEWS = [
  {
    id: "news-1",
    title: "Aetheria-9: Next Gen Quantum Processing Unit Revealed",
    excerpt: "Scientists announce a 1,000-qubit processor working with room-temperature coherence times, paving the way for instantaneous cryptography and material simulation.",
    category: "Hardware",
    source: "Quantum Daily",
    bannerClass: "gradient-banner-3",
    readTime: "3 min read",
    date: "June 07, 2026",
    content: `
      <p>In a historic press release this morning, researchers at the Aetheria Quantum Consortium announced the successful operation of the <strong>Aetheria-9 processor</strong>—the world's first 1,000-qubit quantum processing unit (QPU) capable of maintaining coherence at room temperature (22°C).</p>
      
      <h3>Solving the Cryogenic Barrier</h3>
      <p>Until now, quantum computers required massive dilution refrigerators to cool qubits to near absolute zero (-273.15°C) to prevent noise and decoherence. The Aetheria-9 bypasses this requirement by utilizing a specialized topological diamond nitrogen-vacancy center architecture, trapping qubits in carbon lattices that are unaffected by thermal vibrations.</p>
      
      <h3>What this means for software</h3>
      <p>With room-temperature quantum computing now feasible, commercial QPUs could soon act as coprocessors in standard data centers. This will accelerate drug discovery simulations, cryptography keys decryption, and multi-variable financial portfolio optimization by factors of millions over standard silicon accelerators.</p>
    `
  },
  {
    id: "news-2",
    title: "Python 3.15 Integrates JIT Compiler by Default",
    excerpt: "The newly launched Python 3.15 release features a built-in JIT compiler active by default, boosting numerical loop executions by up to 10x without code changes.",
    category: "Software Updates",
    source: "DevTech Weekly",
    bannerClass: "gradient-banner-4",
    readTime: "2 min read",
    date: "June 05, 2026",
    content: `
      <p>Python 3.15 has officially entered general availability, and it is drawing major applause from the AI and Data Science communities. The headline feature is the full integration of a tier-2 Just-In-Time (JIT) compiler activated by default for all core execution runtimes.</p>
      
      <h3>Under the Hood: Faster Loops</h3>
      <p>Unlike previous experimental JIT flags, Python 3.15 automatically compiles frequently executed bytecode traces into machine instructions on the fly. Mathematical heavy functions and deeply nested loops benefit from optimizations that make native Python code execution speeds competitive with static languages like C++ and Go.</p>
      
      <pre><code># Python 3.15 executes this loop up to 10x faster automatically!
def calculate_sum(limit):
    total = 0
    for i in range(limit):
        total += (i * 2)
    return total
</code></pre>
      
      <p>The steering committee stated that backward compatibility remains 100% intact, meaning legacy packages like NumPy and Pandas will run flawlessly out of the box with instant performance gains.</p>
    `
  },
  {
    id: "news-3",
    title: "OpenSource LLM Surpasses Commercial API Coding Benchmarks",
    excerpt: "A decentralized model named DeepCoder-3, trained by a global developer cooperative, has outperformed major closed models on Python and JS tasks.",
    category: "AI & ML",
    source: "Wired Tech",
    bannerClass: "gradient-banner-2",
    readTime: "4 min read",
    date: "May 31, 2026",
    content: `
      <p>The developer landscape has been shaken by the release of <strong>DeepCoder-3</strong>, a 70-billion parameter code model trained entirely on open-source codebases, community contributions, and synthetic instruction datasets.</p>
      
      <h3>Beating Closed Platforms</h3>
      <p>In standard evaluation benchmarks (HumanEval and MBPP), DeepCoder-3 achieved a 94.2% pass@1 rating in Python coding tasks, outperforming commercial APIs which cost developers subscription fees. The model excels at architectural refactoring, custom testing configurations, and security audits.</p>
      
      <h3>A Win for Privacy</h3>
      <p>Because DeepCoder-3 is distributed under the Apache 2.0 license, developers can download and run it locally on consumer-grade hardware (using 4-bit quantization). This allows corporate software teams to gain code completion advantages without sending proprietary business logic to cloud APIs.</p>
    `
  },
  {
    id: "news-4",
    title: "WebAssembly 3.0 Standard Adopted by W3C Advisory Committee",
    excerpt: "WebAssembly 3.0 enters full standard release, unlocking GPU access, garbage collection, and direct web thread scaling for complex in-browser apps.",
    category: "Standards",
    source: "W3C Press",
    bannerClass: "gradient-banner-1",
    readTime: "3 min read",
    date: "May 20, 2026",
    content: `
      <p>The World Wide Web Consortium (W3C) has formally adopted the WebAssembly 3.0 recommendation. This update is hailed as the most significant web programming breakthrough of the decade, effectively blurring the lines between native desktop applications and browser pages.</p>
      
      <h3>Wasm 3.0 Key Pillars</h3>
      <ul>
        <li><strong>Direct WebGPU Access:</strong> Apps can run high-end graphics calculations and training loops directly in the browser with close-to-zero driver overhead.</li>
        <li><strong>Native Garbage Collection (WasmGC):</strong> Languages like Kotlin, Java, and Dart no longer need to ship their own heavy garbage collector files in the bundle.</li>
        <li><strong>Shared Memory & True Threading:</strong> Enables multi-threaded calculations directly inside modern browser runtimes.</li>
      </ul>
      <p>Major browser vendors have already rolled out complete support, opening the doors for advanced design studios, games, and local AI engines in HTML frames.</p>
    `
  }
];
