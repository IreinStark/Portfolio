import React, { useEffect, useRef } from 'react';
import { Renderer, Camera, Transform, Mesh, Program, Geometry } from 'ogl';

const LiquidChrome = ({ 
  baseColor = [0.1, 0.1, 0.1], 
  speed = 1, 
  amplitude = 0.6,
  interactive = true 
}) => {
  const containerRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const meshRef = useRef(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const animationFrameRef = useRef(null);
  const timeRef = useRef(0);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const { width, height } = container.getBoundingClientRect();

    // Initialize renderer
    const renderer = new Renderer({ 
      width, 
      height, 
      antialias: true,
      alpha: true,
      premultipliedAlpha: false
    });
    renderer.setClearColor(0, 0, 0, 0);
    container.appendChild(renderer.gl.canvas);
    rendererRef.current = renderer;

    // Create camera
    const camera = new Camera(renderer.gl, { fov: 45 });
    camera.position.z = 2;
    cameraRef.current = camera;

    // Create scene
    const scene = new Transform();
    sceneRef.current = scene;

    // Vertex shader
    const vertex = /* glsl */ `
      attribute vec2 position;
      attribute vec2 uv;
      varying vec2 vUv;
      
      void main() {
        vUv = uv;
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;

    // Fragment shader with liquid chrome effect
    const fragment = /* glsl */ `
      precision highp float;
      
      uniform float uTime;
      uniform vec2 uResolution;
      uniform vec2 uMouse;
      uniform vec3 uBaseColor;
      uniform float uSpeed;
      uniform float uAmplitude;
      uniform bool uInteractive;
      
      varying vec2 vUv;
      
      // Noise function
      float noise(vec2 p) {
        return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
      }
      
      // Smooth noise
      float smoothNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        
        float a = noise(i);
        float b = noise(i + vec2(1.0, 0.0));
        float c = noise(i + vec2(0.0, 1.0));
        float d = noise(i + vec2(1.0, 1.0));
        
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      
      // Fractal noise
      float fbm(vec2 p) {
        float value = 0.0;
        float amplitude = 0.5;
        float frequency = 0.0;
        
        for (int i = 0; i < 4; i++) {
          value += amplitude * smoothNoise(p * frequency);
          frequency *= 2.0;
          amplitude *= 0.5;
        }
        return value;
      }
      
      void main() {
        vec2 uv = vUv;
        vec2 p = uv * 2.0 - 1.0;
        p.x *= uResolution.x / uResolution.y;
        
        // Mouse interaction
        vec2 mouse = uInteractive ? uMouse : vec2(0.0);
        vec2 dist = p - mouse;
        float mouseInfluence = uInteractive ? 1.0 / (1.0 + dot(dist, dist) * 2.0) : 0.0;
        
        // Animated flow
        float time = uTime * uSpeed;
        vec2 flow = vec2(
          fbm(uv * 3.0 + vec2(time * 0.3, time * 0.2)),
          fbm(uv * 3.0 + vec2(time * 0.2, time * 0.3))
        );
        
        // Combine flow with mouse influence
        vec2 finalFlow = flow + mouseInfluence * uAmplitude * normalize(dist) * 0.5;
        
        // Create liquid chrome effect
        float n1 = fbm(uv * 4.0 + finalFlow * 2.0 + time * 0.5);
        float n2 = fbm(uv * 6.0 - finalFlow * 1.5 + time * 0.3);
        float n3 = fbm(uv * 8.0 + finalFlow * 1.0 + time * 0.4);
        
        // Combine noise layers for chrome effect
        float chrome = n1 * 0.5 + n2 * 0.3 + n3 * 0.2;
        chrome = pow(chrome, 1.5);
        
        // Create iridescent/chrome colors
        vec3 color1 = vec3(0.2, 0.4, 0.8); // Blue
        vec3 color2 = vec3(0.8, 0.4, 0.2); // Orange
        vec3 color3 = vec3(0.4, 0.8, 0.4); // Green
        
        vec3 chromeColor = mix(
          mix(color1, color2, chrome),
          color3,
          chrome * 0.5
        );
        
        // Apply base color tint
        vec3 finalColor = mix(uBaseColor, chromeColor, 0.8);
        
        // Add highlights
        float highlight = pow(chrome, 3.0) * 0.5;
        finalColor += highlight;
        
        // Add depth with fresnel-like effect
        float edge = 1.0 - abs(dot(normalize(p), vec2(0.0, 1.0)));
        finalColor += edge * 0.2;
        
        gl_FragColor = vec4(finalColor, 1.0);
      }
    `;

    // Create geometry (fullscreen quad)
    const geometry = new Geometry(renderer.gl, {
      position: { size: 2, data: new Float32Array([-1, -1, 3, -1, -1, 3]) },
      uv: { size: 2, data: new Float32Array([0, 0, 2, 0, 0, 2]) }
    });

    // Create program
    const program = new Program(renderer.gl, {
      vertex,
      fragment,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: [width, height] },
        uMouse: { value: [0, 0] },
        uBaseColor: { value: baseColor },
        uSpeed: { value: speed },
        uAmplitude: { value: amplitude },
        uInteractive: { value: interactive }
      }
    });

    // Create mesh
    const mesh = new Mesh(renderer.gl, { geometry, program });
    mesh.setParent(scene);
    meshRef.current = mesh;

    // Mouse move handler
    const handleMouseMove = (e) => {
      if (!interactive) return;
      const rect = container.getBoundingClientRect();
      mouseRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = 1 - ((e.clientY - rect.top) / rect.height) * 2;
      mouseRef.current.x *= rect.width / rect.height;
    };

    // Touch move handler
    const handleTouchMove = (e) => {
      if (!interactive) return;
      e.preventDefault();
      const touch = e.touches[0];
      const rect = container.getBoundingClientRect();
      mouseRef.current.x = ((touch.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = 1 - ((touch.clientY - rect.top) / rect.height) * 2;
      mouseRef.current.x *= rect.width / rect.height;
    };

    if (interactive) {
      container.addEventListener('mousemove', handleMouseMove);
      container.addEventListener('touchmove', handleTouchMove, { passive: false });
    }

    // Animation loop
    const animate = () => {
      timeRef.current += 0.016; // ~60fps
      
      if (meshRef.current) {
        meshRef.current.program.uniforms.uTime.value = timeRef.current;
        meshRef.current.program.uniforms.uMouse.value = [mouseRef.current.x, mouseRef.current.y];
        meshRef.current.program.uniforms.uBaseColor.value = baseColor;
        meshRef.current.program.uniforms.uSpeed.value = speed;
        meshRef.current.program.uniforms.uAmplitude.value = amplitude;
        meshRef.current.program.uniforms.uInteractive.value = interactive;
      }
      
      renderer.render({ scene, camera });
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    // Handle resize
    const handleResize = () => {
      const { width: w, height: h } = container.getBoundingClientRect();
      renderer.setSize(w, h);
      camera.perspective({ aspect: w / h });
      if (meshRef.current) {
        meshRef.current.program.uniforms.uResolution.value = [w, h];
      }
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      if (interactive) {
        container.removeEventListener('mousemove', handleMouseMove);
        container.removeEventListener('touchmove', handleTouchMove);
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (container && renderer.gl.canvas) {
        container.removeChild(renderer.gl.canvas);
      }
    };
  }, [baseColor, speed, amplitude, interactive]);

  return <div ref={containerRef} style={{ width: '100%', height: '100%' }} />;
};

export default LiquidChrome;











