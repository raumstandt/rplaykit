# .asst - Agent System Configuration Directory
# 
# This directory contains all configuration files for the fingerprint enrollment agent system.
# 
# Directory Structure:
# ---------------------
# .asst/
# ├── agent/          - Agent definitions and configurations
# ├── skill/          - Skill modules and capabilities
# ├── hooks/          - Event hooks and callbacks
# ├── operations/     - Core operations that can be executed
# ├── procedures/     - Step-by-step workflow procedures
# ├── routing/        - API routes and request routing
# ├── blueprint/      - Application architecture blueprints
# └── config/         - General configuration files
#
# Project: Fingerprint Enrollment Web Application
# Version: 1.0.0
# Description: Web app for enrolling all 10 fingerprints via photo capture
#
# Usage:
# ------
# This system provides a complete framework for:
# - Capturing fingerprint images using device camera
# - Supporting all 10 fingers (left and right hands)
# - Basic accuracy suitable for document form completion
# - Progress tracking and validation
# - Image storage and management
#
# For more information, see individual configuration files in each subdirectory.

project_info:
  name: fingerprint-enrollment
  version: 1.0.0
  created: 2024
  purpose: document_form_completion
  
supported_fingers:
  left_hand:
    - left_thumb
    - left_index
    - left_middle
    - left_ring
    - left_pinky
  right_hand:
    - right_thumb
    - right_index
    - right_middle
    - right_ring
    - right_pinky

configuration_files:
  agent: agent/fingerprint-agent.yaml
  skill: skill/fingerprint-enrollment.yaml
  hooks: hooks/fingerprint-hooks.yaml
  operations: operations/fingerprint-operations.yaml
  procedures: procedures/fingerprint-procedures.yaml
  routing: routing/api-routes.yaml
  blueprint: blueprint/application-blueprint.yaml
  project: config/project.json
