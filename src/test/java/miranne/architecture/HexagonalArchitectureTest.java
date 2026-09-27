package miranne.architecture;

import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;
import miranne.domain.exception.MiranneException;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RestController;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static com.tngtech.archunit.library.dependencies.SlicesRuleDefinition.slices;

@AnalyzeClasses(packages = "miranne", importOptions = ImportOption.DoNotIncludeTests.class)
class HexagonalArchitectureTest {

    private static final String DOMAIN = "miranne.domain..";
    private static final String INFRASTRUCTURE = "miranne.infra..";

    private static final String DOMAIN_PORT_OUT = "miranne.domain.port.out..";
    private static final String PERSISTENCE_ADAPTER = "miranne.infra.adapter.out.persistence.adapter..";
    private static final String PERSISTENCE_REPOSITORY = "miranne.infra.adapter.out.persistence.repository..";
    private static final String REST_CONTROLLER = "miranne.infra.adapter.in.rest.controller..";

    @ArchTest
    static final ArchRule domain_should_not_depend_on_infrastructure =
            noClasses().that().resideInAPackage(DOMAIN)
                    .should().dependOnClassesThat().resideInAPackage(INFRASTRUCTURE)
                    .because("Domain must not depend on infrastructure layer");

    @ArchTest
    static final ArchRule controllers_should_only_use_domain_usecases_and_models =
            noClasses().that().resideInAPackage(REST_CONTROLLER)
                    .should().dependOnClassesThat().resideInAnyPackage(
                            DOMAIN_PORT_OUT,
                            PERSISTENCE_ADAPTER,
                            PERSISTENCE_REPOSITORY
                    ).because("Controllers should only access UseCase handlers, not outbound ports or adapters");

    @ArchTest
    static final ArchRule repositories_only_accessed_from_infrastructure_adapters =
            noClasses().that().resideOutsideOfPackage(PERSISTENCE_ADAPTER)
                    .and().resideOutsideOfPackage(PERSISTENCE_REPOSITORY)
                    .and().resideOutsideOfPackage("miranne.infra.adapter.out.queue..")
                    .and().resideOutsideOfPackage("miranne.infra.security..")
                    .and().resideOutsideOfPackage("miranne.infra.config..")
                    .should().dependOnClassesThat().resideInAPackage(PERSISTENCE_REPOSITORY)
                    .because("JPA repositories should only be accessed from infrastructure adapters, security and config");

    @ArchTest
    static final ArchRule usecase_handlers_should_be_annotated_with_service =
            classes().that().resideInAPackage("miranne.domain.usecase..")
                    .and().haveSimpleNameEndingWith("Handler")
                    .and().areNotMemberClasses()
                    .and().doNotHaveSimpleName("UseCaseHandler")
                    .should().beAnnotatedWith(Service.class)
                    .because("UseCaseHandler implementations must be Spring @Service beans");

    @ArchTest
    static final ArchRule controllers_should_be_annotated_with_rest_controller =
            classes().that().resideInAPackage(REST_CONTROLLER)
                    .and().haveSimpleNameEndingWith("Controller")
                    .should().beAnnotatedWith(RestController.class)
                    .because("Controllers must be annotated with @RestController");

    @ArchTest
    static final ArchRule custom_exceptions_should_extend_miranne_exception =
            classes().that().resideInAPackage("miranne.domain.exception..")
                    .and().haveSimpleNameEndingWith("Exception")
                    .should().beAssignableTo(MiranneException.class)
                    .because("All custom exceptions must extend MiranneException");

    @ArchTest
    static final ArchRule no_cycles_between_top_level_packages =
            slices().matching("miranne.(*)..")
                    .should().beFreeOfCycles()
                    .because("Top-level packages (domain, infra) must not have cyclic dependencies");

    @ArchTest
    static final ArchRule service_adapters_should_be_annotated_with_service =
            classes().that().resideInAPackage("miranne.infra.adapter..")
                    .and().haveSimpleNameEndingWith("ServiceAdapter")
                    .and().areNotInterfaces()
                    .should().beAnnotatedWith(Service.class)
                    .because("Service adapters must be Spring @Service beans");
}
