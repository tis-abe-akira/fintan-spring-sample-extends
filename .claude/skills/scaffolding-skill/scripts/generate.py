#!/usr/bin/env python3
"""
Scaffolding script for Spring Boot REST API project.
Generates project skeleton with customizable package name.
"""

import os
import sys
import argparse
from pathlib import Path
from jinja2 import Template


def main():
    parser = argparse.ArgumentParser(description='Generate Spring Boot project scaffolding')
    parser.add_argument(
        '--package-name',
        default='com.example.web',
        help='Java package name (e.g., com.example.ai_agent.rest_api)'
    )
    parser.add_argument(
        '--group-id',
        default='com.example',
        help='Maven group ID'
    )
    parser.add_argument(
        '--artifact-id',
        default='sample-project-web',
        help='Maven artifact ID'
    )
    parser.add_argument(
        '--version',
        default='2.0.0',
        help='Project version'
    )
    parser.add_argument(
        '--base-dir',
        default='../../../../sourcecode/web',
        help='Base directory for generated files'
    )

    args = parser.parse_args()

    # Get script directory
    script_dir = Path(__file__).parent
    templates_dir = script_dir.parent / 'templates'
    base_dir = script_dir / args.base_dir

    # Convert package name to path
    # com.example.web -> com/example/web
    package_path = args.package_name.replace('.', '/')

    # Template variables
    context = {
        'package_name': args.package_name,
        'package_name_path': package_path,
        'group_id': args.group_id,
        'artifact_id': args.artifact_id,
        'version': args.version,
    }

    print(f"Generating scaffolding with package: {args.package_name}")
    print(f"Base directory: {base_dir}")

    # Generate pom.xml
    print("\n[1/4] Generating pom.xml...")
    generate_file(
        templates_dir / 'pom.xml.template',
        base_dir / 'pom.xml',
        context
    )

    # Generate application.properties
    print("[2/4] Generating application.properties...")
    src_resources = base_dir / 'src' / 'main' / 'resources'
    src_resources.mkdir(parents=True, exist_ok=True)
    generate_file(
        templates_dir / 'application.properties.template',
        src_resources / 'application.properties',
        context
    )

    # Generate App.java
    print("[3/4] Generating App.java...")
    src_main = base_dir / 'src' / 'main' / 'java' / package_path
    src_main.mkdir(parents=True, exist_ok=True)
    generate_file(
        templates_dir / 'App.java.template',
        src_main / 'App.java',
        context
    )

    # Generate SecurityConfig.java
    print("[4/4] Generating SecurityConfig.java...")
    config_dir = src_main / 'common' / 'config'
    config_dir.mkdir(parents=True, exist_ok=True)
    generate_file(
        templates_dir / 'SecurityConfig.java.template',
        config_dir / 'SecurityConfig.java',
        context
    )

    # Create other directories
    print("\n[5/5] Creating additional directories...")
    (src_main / 'api').mkdir(parents=True, exist_ok=True)
    (base_dir / 'src' / 'test' / 'java' / package_path).mkdir(parents=True, exist_ok=True)

    print(f"\n✅ Scaffolding complete!")
    print(f"\nGenerated structure:")
    print(f"  {base_dir}/")
    print(f"    pom.xml")
    print(f"    src/main/java/{package_path}/")
    print(f"      App.java")
    print(f"      api/")
    print(f"      common/config/")
    print(f"        SecurityConfig.java")
    print(f"    src/main/resources/")
    print(f"      application.properties")
    print(f"    src/test/java/{package_path}/")
    print(f"\nNext steps:")
    print(f"  cd {base_dir}")
    print(f"  mvn compile")
    print(f"  mvn spring-boot:run")


def generate_file(template_path: Path, output_path: Path, context: dict):
    """Generate a file from a template."""
    if not template_path.exists():
        print(f"❌ Error: Template not found: {template_path}")
        sys.exit(1)

    # Read template
    with open(template_path, 'r', encoding='utf-8') as f:
        template_content = f.read()

    # Render with Jinja2
    template = Template(template_content)
    rendered = template.render(**context)

    # Write output
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write(rendered)

    print(f"  ✓ {output_path.relative_to(Path.cwd())}")


if __name__ == '__main__':
    main()
