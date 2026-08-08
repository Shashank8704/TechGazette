import { SkillOption } from '../types';

export const SKILLS_MASTER: SkillOption[] = [
  // ECE - VLSI & Silicon
  { id: 's1', name: 'SystemVerilog', domain: 'ECE', category: 'VLSI & Silicon' },
  { id: 's2', name: 'Verilog / VHDL', domain: 'ECE', category: 'VLSI & Silicon' },
  { id: 's3', name: 'UVM (Universal Verification Methodology)', domain: 'ECE', category: 'VLSI & Silicon' },
  { id: 's4', name: 'FPGA Prototyping (Xilinx / Altera)', domain: 'ECE', category: 'VLSI & Silicon' },
  { id: 's5', name: 'ASIC Physical Design & Synthesis', domain: 'ECE', category: 'VLSI & Silicon' },
  { id: 's6', name: 'Static Timing Analysis (STA / PrimeTime)', domain: 'ECE', category: 'VLSI & Silicon' },
  { id: 's7', name: 'Cadence Virtuoso / Synopsys', domain: 'ECE', category: 'VLSI & Silicon' },

  // ECE - Embedded & RTOS
  { id: 's8', name: 'Embedded C / C++', domain: 'ECE', category: 'Embedded & RTOS' },
  { id: 's9', name: 'FreeRTOS / VxWorks', domain: 'ECE', category: 'Embedded & RTOS' },
  { id: 's10', name: 'ARM Cortex-M / RISC-V Architecture', domain: 'ECE', category: 'Embedded & RTOS' },
  { id: 's11', name: 'Device Drivers & Linux Kernel', domain: 'ECE', category: 'Embedded & RTOS' },
  { id: 's12', name: 'STM32 / ESP32 Microcontrollers', domain: 'ECE', category: 'Embedded & RTOS' },
  { id: 's13', name: 'I2C, SPI, UART, CAN, PCIe Protocols', domain: 'ECE', category: 'Embedded & RTOS' },

  // ECE - Core Electronics & Wireless
  { id: 's14', name: 'PCB Layout Design (KiCAD / Altium)', domain: 'ECE', category: 'Core Electronics & Wireless' },
  { id: 's15', name: 'RF & Microwave Engineering', domain: 'ECE', category: 'Core Electronics & Wireless' },
  { id: 's16', name: 'DSP & Matlab Signal Processing', domain: 'ECE', category: 'Core Electronics & Wireless' },
  { id: 's17', name: 'IoT Firmware & BLE/Zigbee', domain: 'ECE', category: 'Core Electronics & Wireless' },
  { id: 's18', name: '5G NR Protocol Stack', domain: 'ECE', category: 'Core Electronics & Wireless' },

  // IT - Software Engineering
  { id: 's19', name: 'Python', domain: 'IT', category: 'Software Engineering' },
  { id: 's20', name: 'JavaScript / TypeScript', domain: 'IT', category: 'Software Engineering' },
  { id: 's21', name: 'React / Next.js', domain: 'IT', category: 'Software Engineering' },
  { id: 's22', name: 'Node.js / Express', domain: 'IT', category: 'Software Engineering' },
  { id: 's23', name: 'Java / Spring Boot', domain: 'IT', category: 'Software Engineering' },
  { id: 's24', name: 'C++ Systems Programming', domain: 'BOTH', category: 'Software Engineering' },
  { id: 's25', name: 'PostgreSQL / SQL Databases', domain: 'IT', category: 'Software Engineering' },
  { id: 's26', name: 'RESTful & GraphQL APIs', domain: 'IT', category: 'Software Engineering' },

  // IT - Cloud & DevOps
  { id: 's27', name: 'Docker & Microservices', domain: 'IT', category: 'Cloud, DevOps & Security' },
  { id: 's28', name: 'Kubernetes (K8s)', domain: 'IT', category: 'Cloud, DevOps & Security' },
  { id: 's29', name: 'AWS / GCP / Azure Cloud', domain: 'IT', category: 'Cloud, DevOps & Security' },
  { id: 's30', name: 'CI/CD Pipelines (GitHub Actions / Jenkins)', domain: 'IT', category: 'Cloud, DevOps & Security' },
  { id: 's31', name: 'Linux System Administration & Bash', domain: 'BOTH', category: 'Cloud, DevOps & Security' },

  // IT - Data & AI
  { id: 's32', name: 'PyTorch / TensorFlow', domain: 'IT', category: 'Data, AI & Machine Learning' },
  { id: 's33', name: 'Computer Vision & OpenCV', domain: 'BOTH', category: 'Data, AI & Machine Learning' },
  { id: 's34', name: 'TinyML & Edge AI Inference', domain: 'BOTH', category: 'Data, AI & Machine Learning' },
  { id: 's35', name: 'CUDA & Parallel GPU Programming', domain: 'BOTH', category: 'Data, AI & Machine Learning' },
  { id: 's36', name: 'Pandas / Data Analytics Pipeline', domain: 'IT', category: 'Data, AI & Machine Learning' },
];

export const DEFAULT_USER_PROFILE = {
  name: 'Fresher Engineer',
  domain: 'ECE' as const,
  experienceLevel: 'Entry Level (0-2 yrs)' as const,
  selectedSkills: ['Embedded C / C++', 'SystemVerilog', 'ARM Cortex-M / RISC-V Architecture', 'Python', 'I2C, SPI, UART, CAN, PCIe Protocols'],
  targetRole: 'Embedded Software Engineer / Silicon Verification Eng',
  preferredWorkType: 'ALL' as const,
  locationPreference: 'Hyderabad, India / Remote',
};
