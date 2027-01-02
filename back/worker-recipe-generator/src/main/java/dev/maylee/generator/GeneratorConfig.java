package dev.maylee.generator;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * Active les réglages du generator.
 */
@Configuration
@EnableConfigurationProperties(GeneratorProperties.class)
class GeneratorConfig {
}
