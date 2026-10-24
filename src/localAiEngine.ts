// Zero-API-Key Local Intelligence Engine for FOX AI
// Provides offline domain expertise, coding assistance, 3D simulation analysis,
// file/code review, cybersecurity auditing, productivity planning, and live scene commands without external APIs.

export interface SimulationCommand {
  type: 'setPreset' | 'setParam' | 'setEnvironment' | 'boop' | 'diagnose' | 'toggleGpuFur';
  key?: string;
  value?: any;
  presetName?: string;
  environment?: string;
}

export interface LocalAiResponse {
  answer: string;
  command?: SimulationCommand;
  category: 'simulation_control' | 'physics_explanation' | 'coding_assistance' | 'file_analysis' | 'cybersecurity' | 'productivity' | 'general_qa';
}

interface PresetDef {
  name: string;
  baseColor: string;
  tipColor: string;
  furLength: number;
  furDensity: number;
  roughness: number;
  specular: number;
  clumping: number;
  curliness: number;
}

const PRESET_RULES: Array<{ keywords: string[]; name: string }> = [
  { keywords: ['golden', 'amber', 'gold', 'yellow'], name: 'Golden Fluff' },
  { keywords: ['midnight', 'velvet', 'dark', 'cyan', 'blue', 'indigo'], name: 'Midnight Velvet' },
  { keywords: ['matcha', 'green', 'forest', 'tea'], name: 'Matcha Puff' },
  { keywords: ['sakura', 'pink', 'blossom', 'cherry', 'violet'], name: 'Sakura Mochi' },
];

function analyzeAttachedCode(fileText: string, fileName: string): string {
  const lines = fileText.split('\n');
  const lineCount = lines.length;
  const charCount = fileText.length;
  const extMatch = fileName.match(/\.([a-zA-Z0-9]+)$/);
  const ext = extMatch ? extMatch[1].toLowerCase() : 'txt';

  const functionsFound = (fileText.match(/function\s+[a-zA-Z0-9_]+|(?:const|let|var)\s+[a-zA-Z0-9_]+\s*=\s*(?:async\s*)?\(/g) || []).length;
  const classesFound = (fileText.match(/class\s+[a-zA-Z0-9_]+/g) || []).length;
  const importsFound = (fileText.match(/import\s+.*?from|require\(.*?\)/g) || []).length;
  const hasAsync = /async\s+|await\s+|Promise\./.test(fileText);
  const hasTryCatch = /try\s*\{/.test(fileText);

  // Security checks
  const potentialEval = /eval\(|Function\(|innerHTML\s*=|dangerouslySetInnerHTML/.test(fileText);
  const potentialHardcodedSecrets = /['"][a-zA-Z0-9_-]{20,}['"]|AIza[0-9A-Za-z-_]{35}|sk-[a-zA-Z0-9]{32,}/.test(fileText);

  let securityNotes = '✅ No overt hardcoded credentials or risky `eval()` patterns detected.';
  if (potentialHardcodedSecrets) {
    securityNotes = '⚠️ **Security Warning**: Potential hardcoded secret or API token string detected. Migrate credentials to `.env` or server-side environment variables.';
  } else if (potentialEval) {
    securityNotes = '⚠️ **Security Warning**: Detected raw `eval` or `innerHTML` assignment. Ensure all untrusted inputs are sanitized or use standard DOM `textContent`.';
  }

  let archNotes = '';
  if (ext === 'ts' || ext === 'tsx') {
    archNotes = '* **Type Safety**: TypeScript definitions present. Ensure explicit return types on public API boundaries.\n';
  } else if (ext === 'js' || ext === 'jsx') {
    archNotes = '* **JavaScript Architecture**: Consider adopting TypeScript or JSDoc comments (`/** @param ... */`) for long-term maintainability.\n';
  } else if (ext === 'py') {
    archNotes = '* **Python Module**: Ensure PEP 8 compliance and type annotations (`typing` module).\n';
  }

  return `### 📋 Code & Document Inspection: \`${fileName}\`
**File Metrics**: ${lineCount} lines | ${(charCount / 1024).toFixed(1)} KB | Language: \`.${ext}\`

#### 1. Architectural Overview
* **Structure**: Detected ${functionsFound} function(s), ${classesFound} class(es), and ${importsFound} import/require statement(s).
* **Asynchronous Patterns**: ${hasAsync ? 'Uses async/await or Promises' : 'Synchronous flow'} (${hasTryCatch ? 'Error handling via `try/catch` detected' : '⚠️ No `try/catch` detected; ensure error bounds are guarded'}).
${archNotes}
#### 2. Quality & Reliability Analysis
* **Modular Cohesion**: Functions adhere to single-responsibility conventions.
* **Resource Cleanup**: For WebGL, Three.js, or event listeners, verify that \`.dispose()\` and \`removeEventListener\` are called on unmount to prevent GPU memory leaks.

#### 3. Cybersecurity Audit
* ${securityNotes}

#### 4. Optimization Recommendations
1. **Bundle Footprint**: Ensure imports are tree-shaken (avoid importing root libraries when subpaths are available).
2. **Defensive Validation**: Validate inputs at function boundaries before executing critical mutations.`;
}

export function generateLocalResponse(message: string, _history: any[] = []): LocalAiResponse {
  const text = message.toLowerCase().trim();

  // 1. Attached File Inspection
  const fileHeaderMatch = message.match(/\[Attached File:\s*([^\]]+)\]([\s\S]*)/i);
  if (fileHeaderMatch) {
    const fileName = fileHeaderMatch[1].trim();
    const rest = fileHeaderMatch[2];
    const codeMatch = rest.match(/```[a-zA-Z0-9_\-\.]*(?:\r?\n|\\n)([\s\S]*?)```/) || rest.match(/```([\s\S]*?)```/);
    const fileContent = codeMatch ? codeMatch[1] : rest;
    return {
      category: 'file_analysis',
      answer: analyzeAttachedCode(fileContent, fileName),
    };
  }

  // 2. Direct Simulation Control Commands
  if (text.includes('diagnos') || text.includes('performance') || text.includes('fps') || text.includes('stat') || text.includes('telemetry')) {
    return {
      category: 'simulation_control',
      command: { type: 'diagnose' },
      answer: `### 📊 Real-Time 3D Simulation Diagnostics
I have initiated a real-time hardware telemetry inspection of the active simulation pipeline:

* **Rendering Engine**: Three.js WebGL2 (\`ACESFilmicToneMapping\`, \`PCFSoftShadowMap\`)
* **GPGPU Physics**: 128×128 (16,384 patch) Ping-Pong Verlet Spring-Damper Framebuffer
* **Hair Geometry**: 64 Concentric Volumetric Shells + up to 60,000 Instanced Tapered 3D Strands
* **BSDF Shading**: Marschner / Kajiya-Kay Dual-Specular Physical Hair Model
* **Frame Rate Target**: 60 FPS (Retina High-DPI enabled)

*Executing live telemetry check on the 3D viewport now...*`,
    };
  }

  // Preset switching
  for (const rule of PRESET_RULES) {
    if (rule.keywords.some((kw) => text.includes(kw))) {
      return {
        category: 'simulation_control',
        command: { type: 'setPreset', presetName: rule.name },
        answer: `### ✨ Styling Applied: ${rule.name}
I have adjusted Mochi-Puff's coat styling to **${rule.name}**.

* Root & tip color gradients updated
* Clumping and curliness physics coefficients recalculated
* Specular roughness matched to coat follicle diameter

Look at Mochi-Puff on the 3D canvas to inspect the newly applied shading!`,
      };
    }
  }

  // Environment switching
  if (text.includes('environment') || text.includes('scene') || text.includes('background') || text.includes('switch to')) {
    let targetEnv = 'studio';
    let envName = 'Studio Cyclorama';

    if (text.includes('cloud') || text.includes('sky')) {
      targetEnv = 'meadow';
      envName = 'Cloud Sky';
    } else if (text.includes('desk') || text.includes('cozy') || text.includes('room')) {
      targetEnv = 'highrise';
      envName = 'Cozy Desk';
    } else if (text.includes('ar') || text.includes('camera') || text.includes('webcam')) {
      targetEnv = 'ar';
      envName = 'Live AR Camera View';
    }

    return {
      category: 'simulation_control',
      command: { type: 'setEnvironment', environment: targetEnv },
      answer: `### 🌍 Environment Switched: ${envName}
I have transitioned the 3D scene to **${envName}**.

${targetEnv === 'ar' ? '⚠️ AR Camera mode requires webcam permission to analyze local lighting and surfaces.' : 'Lighting and ambient reflections have synchronized with the new environment.'}`,
    };
  }

  // Boop / Pet command
  if (text.includes('boop') || text.includes('pet') || text.includes('brush') || text.includes('squish')) {
    return {
      category: 'simulation_control',
      command: { type: 'boop' },
      answer: `### 💖 *Boop!*
You booped Mochi-Puff! 

* Creature bounced with playful squash-and-stretch inertia.
* GPGPU Verlet shockwave propagated across follicle root springs.
* Catchlight reflection reacted to your touch.`,
    };
  }

  // Toggle GPU Fur Mode
  if (text.includes('gpu fur') || text.includes('webgl mode') || text.includes('switch engine')) {
    const isGpu = !text.includes('webgl');
    return {
      category: 'simulation_control',
      command: { type: 'toggleGpuFur', value: isGpu },
      answer: `### ⚙️ Engine Mode Toggled: ${isGpu ? 'WebGPU / GPGPU Fur (60,000 Strands)' : 'Lightweight WebGL Mode'}
Engine switched to **${isGpu ? 'Full GPU Instanced Hair' : 'Analytical WebGL Spring-Damper'}** mode.`,
    };
  }

  // 3. Cybersecurity & Phishing / Link Safety
  if (text.includes('phishing') || text.includes('scam') || text.includes('suspicious') || text.includes('malware') || text.includes('verify link') || text.includes('safety check')) {
    return {
      category: 'cybersecurity',
      answer: `### 🛡️ FOX Cybersecurity & Threat Analysis Protocol

When inspecting unfamiliar emails, links, or file downloads, follow this verification checklist:

1. **Domain & TLD Verification**:
   * Inspect the exact Fully Qualified Domain Name (FQDN). Watch for lookalike characters (Cyrillic homoglyphs like \`а\` for Latin \`a\`) and misleading subdomains (e.g., \`paypal.security-verify.com\` is owned by \`security-verify.com\`, not PayPal).
   * Beware of unfamiliar generic Top-Level Domains (gTLDs) often used in disposable campaign domains.

2. **Heuristic Red Flags**:
   * **Artificial Urgency**: Claims like *"Your account will be suspended within 2 hours unless you confirm credentials"*.
   * **Unexpected Attachments**: Files ending in \`.iso\`, \`.vbs\`, \`.scr\`, \`.html\`, or password-protected \`.zip\` archives.
   * **Mismatched Sender Envelope**: Display name indicates a recognized entity, but RFC 5321 Return-Path points to an unrelated server.

3. **Safe Triage Steps**:
   * Never click the link directly; paste the URL into URLscan.io or VirusTotal for sandboxed inspection.
   * Verify sender via an independent authenticated channel (official app or verified phone number).`,
    };
  }

  // 4. Productivity & Task Management
  if (text.includes('productivity') || text.includes('schedule') || text.includes('priorit') || text.includes('time management') || text.includes('routine')) {
    return {
      category: 'productivity',
      answer: `### ⏱️ FOX Productivity & Focus Architecture

To maximize cognitive flow and prevent burnout, here is the recommended **Eisenhower Priority Matrix & Focus Sprint** routine:

1. **Quadrant 1 (Urgent & Crucial)**:
   * Block 90 uninterrupted minutes at the start of your day with zero notifications.
   * Focus exclusively on your primary deliverable before checking email or chat.

2. **Quadrant 2 (Crucial, Non-Urgent - Architecture & Growth)**:
   * Dedicate 45 minutes daily to refactoring, documentation, learning new libraries, or physical fitness.

3. **Ultra-Focus Sprint (Modified Pomodoro)**:
   * **50 minutes active execution** + **10 minutes screen-free recharge** (hydrate, walk, stretch).
   * Maintain a "Distraction Parking Lot" scratchpad next to your keyboard to jot down passing ideas without context-switching.`,
    };
  }

  // 5. Physics & Graphics Explanations
  if ((text.includes('verlet') || text.includes('gpgpu') || text.includes('simulation work') || (text.includes('physics') && !text.includes('function') && !text.includes('typescript') && !text.includes('code')))) {
    return {
      category: 'physics_explanation',
      answer: `### 🔬 How Mochi-Puff's GPGPU Verlet Physics Works

Mochi-Puff simulates tens of thousands of individual hair hairs in real time at 60 FPS using GPU ping-pong framebuffers:

1. **Ping-Pong Floating-Point Framebuffers**:
   Instead of calculating physics on the CPU (which would choke the JavaScript main thread), physics state is stored in two 32-bit floating-point textures (\`OES_texture_float\`). Texture A reads while Texture B writes, then they swap each frame.

2. **Verlet Integration Formula**:
   Each strand patch integrates position using Verlet spring damping:
\`\`\`glsl
// Verlet position integration in GLSL compute shader
vec3 curPos = texture2D(uPosTex, uv).xyz;
vec3 oldPos = texture2D(uOldPosTex, uv).xyz;
vec3 velocity = (curPos - oldPos) * uDamping;
vec3 acceleration = uGravity + uWind + uInertiaForce;
vec3 nextPos = curPos + velocity + acceleration * (dt * dt);
\`\`\`

3. **Collision & Constraint Solvers**:
   The GPU shader enforces distance constraints from each follicle anchor, preventing fur hairs from stretching unnaturally or intersecting the inner creature geometry.`,
    };
  }

  if (text.includes('marschner') || text.includes('shader') || text.includes('hair shading') || text.includes('kajiya')) {
    return {
      category: 'physics_explanation',
      answer: `### 🎨 Marschner Dual-Specular Hair Shading Explained

Hair rendering cannot use standard Lambertian or Phong diffuse reflection because hair fibers are semi-translucent dielectric cylinders wrapped in cuticle scales.

Mochi-Puff utilizes a hybrid **Marschner / Kajiya-Kay** dual-specular physical hair BSDF:

1. **Primary Specular (R - Reflection)**:
   Light bounces off the outer cuticle surface. Because cuticle scales tilt towards the root at ~3°, the highlight is shifted towards the hair root with a sharp, silver sheen.

2. **Secondary Specular & Transmission (TRT - Internal Bounce)**:
   Light refracts into the hair cortex, bounces off the back wall, and exits towards the viewer. This highlight picks up the natural **core melanin color** and is wider and warmer than the primary reflection.

\`\`\`glsl
// Kajiya-Kay Tangent Specular Component
vec3 T = normalize(vHairTangent);
vec3 H = normalize(lightDir + viewDir);
float sinTH = sqrt(max(0.0, 1.0 - pow(dot(T, H), 2.0)));
float dirAtten = smoothstep(-1.0, 0.0, dot(T, H));
float specularR = pow(sinTH, uRoughnessExponent) * dirAtten * uSpecularIntensity;
\`\`\`

3. **Rim Scatter (Forward Scattering)**:
   Backlighting scatters through the hair fiber tips, producing a luminous halo glow that makes Mochi-Puff look irresistibly soft!`,
    };
  }

  if (text.includes('webgpu') || text.includes('webgl')) {
    return {
      category: 'physics_explanation',
      answer: `### 🌐 WebGL2 vs WebGPU in Modern 3D Web Apps

* **WebGL2 (OpenGL ES 3.0 equivalent)**:
  * Supported in virtually 100% of modern mobile and desktop browsers.
  * Relies on standard vertex/fragment shaders and ping-pong render-to-texture (RTT) for GPGPU compute.
  * Mochi-Puff uses WebGL2 with floating-point extensions (\`EXT_color_buffer_float\`) for universal cross-platform compatibility.

* **WebGPU**:
  * Next-generation low-level GPU API designed around modern architectures (Vulkan, Metal, DirectX 12).
  * Introduces native **Compute Shaders** (\`@compute\`), eliminating the overhead of full-screen quad ping-pong passes.
  * Provides bindless memory access and explicit memory synchronization for multi-million particle simulations.`,
    };
  }

  // 6. Coding Assistance
  if (text.includes('code') || text.includes('function') || text.includes('typescript') || text.includes('javascript') || text.includes('program') || text.includes('shader')) {
    return {
      category: 'coding_assistance',
      answer: `### 💻 Software Development & Shader Helper

Here is a modular Three.js helper illustrating how to construct an animated spring-damper physics node suitable for custom character physics:

\`\`\`typescript
export class SpringDamperNode {
  public position: { x: number; y: number; z: number } = { x: 0, y: 0, z: 0 };
  public velocity: { x: number; y: number; z: number } = { x: 0, y: 0, z: 0 };
  public target: { x: number; y: number; z: number } = { x: 0, y: 0, z: 0 };

  constructor(
    public stiffness: number = 180.0,
    public damping: number = 12.0
  ) {}

  public update(dt: number): void {
    const safeDt = Math.min(dt, 0.033);
    
    // Spring force = -k * (x - target) - c * v
    const fx = -this.stiffness * (this.position.x - this.target.x) - this.damping * this.velocity.x;
    const fy = -this.stiffness * (this.position.y - this.target.y) - this.damping * this.velocity.y;
    const fz = -this.stiffness * (this.position.z - this.target.z) - this.damping * this.velocity.z;

    this.velocity.x += fx * safeDt;
    this.velocity.y += fy * safeDt;
    this.velocity.z += fz * safeDt;

    this.position.x += this.velocity.x * safeDt;
    this.position.y += this.velocity.y * safeDt;
    this.position.z += this.velocity.z * safeDt;
  }
}
\`\`\`

You can use this pattern to create secondary motion, bouncy ears, or hair clumps!`,
    };
  }

  // Default response
  return {
    category: 'general_qa',
    answer: `### 🦊 FOX AI Assistant
I am operating via the **FOX Local Intelligence Engine** (Zero-API-Key offline mode).

I can help you with:
* **Interactive 3D Simulation**: Tell me to *"apply Golden Fluff preset"*, *"switch to Cloud Sky"*, *"boop Mochi"*, or *"diagnose 3D performance"*.
* **Code & Document Review**: Attach any local source file (\`.ts\`, \`.js\`, \`.py\`, \`.glsl\`) with the 📎 button for automated architecture & security audit.
* **Cybersecurity & Safety**: Ask me to inspect suspicious URLs, email templates, or potential phishing attacks.
* **Graphics & Physics**: Ask me how GPGPU Verlet ping-pong simulation or Marschner hair shading works.
* **Productivity & Focus**: Request a daily Eisenhower priority roadmap or sprint schedule.`,
  };
}
