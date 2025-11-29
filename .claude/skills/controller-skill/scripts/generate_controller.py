#!/usr/bin/env python3
"""
Controller generation script for Spring Boot REST API.
Generates dummy Controller implementations that return 200-series status codes.
"""

import os
import sys
import argparse
from pathlib import Path
from jinja2 import Template
import glob


def detect_package_name(base_dir: Path) -> str:
    """
    Detect package name from App.java

    Searches for App.java under base_dir/src/main/java/**/App.java
    and extracts package name from the first line.
    """
    # Search for App.java
    app_java_files = list(base_dir.glob('src/main/java/**/App.java'))

    if not app_java_files:
        raise FileNotFoundError(f"App.java not found under {base_dir}/src/main/java/")

    app_java_path = app_java_files[0]

    # Read first line to get package declaration
    with open(app_java_path, 'r', encoding='utf-8') as f:
        first_line = f.readline().strip()

    # Extract package name from "package xxx.yyy.zzz;"
    if not first_line.startswith('package '):
        raise ValueError(f"Invalid package declaration in {app_java_path}: {first_line}")

    package_name = first_line.replace('package ', '').replace(';', '').strip()
    print(f"  ✓ Detected package: {package_name}")

    return package_name


def load_template(template_path: Path) -> Template:
    """Load a Jinja2 template from file."""
    if not template_path.exists():
        raise FileNotFoundError(f"Template not found: {template_path}")

    with open(template_path, 'r', encoding='utf-8') as f:
        template_content = f.read()

    return Template(template_content)


def generate_methods(endpoints: list, templates_dir: Path, context: dict) -> str:
    """
    Generate method implementations based on selected endpoints.

    Args:
        endpoints: List of endpoint names (e.g., ['list', 'get', 'create'])
        templates_dir: Path to templates directory
        context: Template context variables

    Returns:
        Rendered methods as string
    """
    method_mapping = {
        'list': 'method_list.java.template',
        'get': 'method_get.java.template',
        'create': 'method_create.java.template',
        'update': 'method_update.java.template',
        'delete': 'method_delete.java.template',
    }

    methods = []

    for endpoint in endpoints:
        if endpoint not in method_mapping:
            print(f"  ⚠ Warning: Unknown endpoint '{endpoint}', skipping")
            continue

        template_file = method_mapping[endpoint]
        template_path = templates_dir / template_file

        template = load_template(template_path)
        rendered = template.render(**context)
        methods.append(rendered)
        print(f"  ✓ Generated {endpoint} endpoint")

    return '\n'.join(methods)


def main():
    parser = argparse.ArgumentParser(description='Generate Spring Boot Controller')
    parser.add_argument(
        '--entity-name',
        required=True,
        help='Entity name in PascalCase (e.g., Client, Project)'
    )
    parser.add_argument(
        '--domain',
        required=True,
        help='Domain name in lowercase (e.g., client, project)'
    )
    parser.add_argument(
        '--endpoints',
        default='all',
        help='Comma-separated endpoint list (e.g., list,get,create) or "all"'
    )
    parser.add_argument(
        '--base-dir',
        default='../../../../sourcecode/web',
        help='Base directory for project (default: ../../../../sourcecode/web)'
    )
    parser.add_argument(
        '--output-dir',
        help='Output directory (default: auto-detect from base-dir and package)'
    )

    args = parser.parse_args()

    # Get script directory
    script_dir = Path(__file__).parent
    templates_dir = script_dir.parent / 'templates'
    base_dir = (script_dir / args.base_dir).resolve()

    print(f"Generating Controller for {args.entity_name}...")
    print(f"Base directory: {base_dir}")

    # Detect package name from App.java
    try:
        package_name = detect_package_name(base_dir)
    except (FileNotFoundError, ValueError) as e:
        print(f"❌ Error: {e}")
        sys.exit(1)

    # Parse endpoints
    if args.endpoints.lower() == 'all':
        endpoints = ['list', 'get', 'create', 'update', 'delete']
        print(f"  ✓ Generating all endpoints")
    else:
        endpoints = [ep.strip() for ep in args.endpoints.split(',')]
        print(f"  ✓ Generating endpoints: {', '.join(endpoints)}")

    # Generate entities_path (simple: add 's')
    entities_path = args.domain + 's'

    # Template context
    context = {
        'package_name': package_name,
        'entity_name': args.entity_name,
        'domain': args.domain,
        'entities_path': entities_path,
    }

    # Generate methods
    print("\nGenerating methods...")
    methods = generate_methods(endpoints, templates_dir, context)
    context['methods'] = methods

    # Load and render controller template
    print("\nGenerating Controller class...")
    controller_template = load_template(templates_dir / 'controller_base.java.template')
    controller_code = controller_template.render(**context)

    # Determine output directory
    if args.output_dir:
        output_dir = Path(args.output_dir)
    else:
        # Auto-detect: base_dir/src/main/java/{package_path}/api/{domain}/controller
        package_path = package_name.replace('.', '/')
        output_dir = base_dir / 'src' / 'main' / 'java' / package_path / 'api' / args.domain / 'controller'

    # Create output directory
    output_dir.mkdir(parents=True, exist_ok=True)

    # Write controller file
    output_file = output_dir / f'{args.entity_name}Controller.java'
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write(controller_code)

    print(f"\n✅ Controller generated successfully!")
    print(f"\nGenerated file:")
    print(f"  {output_file}")
    print(f"\nNext steps:")
    print(f"  cd {base_dir}")
    print(f"  mvn compile")
    print(f"  mvn spring-boot:run")
    print(f"\nSwagger UI:")
    print(f"  http://localhost:8081/swagger-ui.html")


if __name__ == '__main__':
    main()
