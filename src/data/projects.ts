import type { Project } from '@/types'

/**
 * Placeholder projects. Each one describes the *kind* of system you might showcase.
 * Replace them with your real work, set `placeholder: false`, and only add
 * `outcomes` you can verify. Add `links.github` / `links.demo` when available.
 *
 * `dev` feeds the Dev mode toggle on /professional. The samples below show the kind of
 * endpoint and code each project has. [EDIT] Swap them for real snippets from your repos.
 */
export const projects: Project[] = [
  {
    slug: 'enterprise-management-platform',
    title: 'Enterprise Management Platform',
    category: 'Enterprise Platform',
    summary:
      'A modular back-office platform for managing users, departments, workflows and audit trails, built as a set of Spring Boot services behind a React dashboard.',
    stack: ['Java', 'Spring Boot', 'Spring Security', 'Oracle', 'JPA', 'React'],
    challenges: [
      'Role-based access across many modules without duplicating rules',
      'Keeping audit history consistent across transactional writes',
    ],
    architecture: [
      'Layered services: controller → service → repository',
      'Centralised authorization with method-level security',
      'DTO mapping with MapStruct to keep entities internal',
    ],
    problem:
      'Organisations often juggle spreadsheets and disconnected tools for core operations, which makes permissions, reporting and accountability hard to manage.',
    solution:
      'A single platform with clear module boundaries, consistent role-based access and a shared audit layer, exposed through a documented REST API and a responsive dashboard.',
    approach: [
      'Model the domain first and agree on API contracts before implementation',
      'Introduce authorization as a cross-cutting concern instead of per-endpoint checks',
      'Write integration tests around transactional boundaries',
    ],
    outcomes: [],
    links: {},
    dev: {
      method: 'GET',
      path: '/api/v1/departments/42/members?page=0&size=2',
      status: '200 OK',
      request: `Authorization: Bearer eyJhbGciOi...
Accept: application/json`,
      response: `{
  "content": [
    { "id": 7, "name": "Asha Menon", "role": "MANAGER" },
    { "id": 9, "name": "Vivek Nair", "role": "STAFF" }
  ],
  "page": 0,
  "size": 2,
  "totalElements": 14
}`,
      codeFile: 'DepartmentController.java',
      code: `@RestController
@RequestMapping("/api/v1/departments")
@RequiredArgsConstructor
public class DepartmentController {

  private final DepartmentService service;

  @GetMapping("/{id}/members")
  @PreAuthorize("hasAuthority('DEPARTMENT_READ')")
  public Page<MemberDto> members(@PathVariable Long id, Pageable page) {
    return service.findMembers(id, page);
  }
}`,
    },
    visual: 'dashboard',
    year: '20XX',
    placeholder: true,
  },
  {
    slug: 'rest-api-architecture',
    title: 'Scalable REST API Architecture',
    category: 'API Architecture',
    summary:
      'A versioned, well-documented REST API foundation with consistent error handling, pagination, validation and observability built in from day one.',
    stack: ['Java', 'Spring Boot', 'REST', 'OpenAPI', 'Docker', 'Maven'],
    challenges: [
      'Consistent error contracts across every endpoint',
      'Evolving the API without breaking existing clients',
    ],
    architecture: [
      'URI-based versioning with deprecation headers',
      'Global exception handling with RFC 7807 problem details',
      'Bean Validation on every request DTO',
    ],
    problem:
      'APIs that grow organically become inconsistent: every endpoint paginates, validates and fails differently, which slows down every client that integrates with them.',
    solution:
      'A reusable API foundation with shared conventions for errors, pagination, validation and documentation so new endpoints are consistent by default.',
    approach: [
      'Define conventions in a short API style guide',
      'Encode the conventions in shared base classes and advice',
      'Generate OpenAPI documentation from the code',
    ],
    outcomes: [],
    links: {},
    dev: {
      method: 'POST',
      path: '/api/v1/orders',
      status: '400 Bad Request',
      request: `{
  "customerId": 18,
  "items": []
}`,
      response: `{
  "type": "https://api.example.com/problems/validation",
  "title": "Validation failed",
  "status": 400,
  "detail": "items: must not be empty",
  "instance": "/api/v1/orders"
}`,
      codeFile: 'ApiExceptionHandler.java',
      code: `@RestControllerAdvice
public class ApiExceptionHandler {

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ProblemDetail invalid(MethodArgumentNotValidException ex) {
    // One error shape for every endpoint (RFC 7807)
    ProblemDetail pd = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
    pd.setTitle("Validation failed");
    pd.setDetail(firstError(ex));
    return pd;
  }
}`,
    },
    visual: 'api',
    year: '20XX',
    placeholder: true,
  },
  {
    slug: 'authentication-authorization-system',
    title: 'Authentication & Authorization System',
    category: 'Security',
    summary:
      'Stateless authentication with JWT access and refresh tokens, role and permission based authorization, and secure password handling on Spring Security.',
    stack: ['Spring Security', 'JWT', 'Java', 'Spring Boot', 'SQL'],
    challenges: [
      'Refresh-token rotation and revocation in a stateless design',
      'Fine-grained permissions without bloating the token',
    ],
    architecture: [
      'Custom security filter chain for token validation',
      'Short-lived access tokens with rotating refresh tokens',
      'Permission checks via method security annotations',
    ],
    problem:
      'Authentication is easy to get subtly wrong, and many applications mix session, token and permission logic in ways that are hard to audit.',
    solution:
      'A focused auth module with a clear token lifecycle, explicit permission model and secure defaults that other services can rely on.',
    approach: [
      'Threat-model the login, refresh and logout flows',
      'Keep tokens small; resolve permissions server-side',
      'Cover every security rule with automated tests',
    ],
    outcomes: [],
    links: {},
    dev: {
      method: 'POST',
      path: '/api/v1/auth/refresh',
      status: '200 OK',
      request: `{
  "refreshToken": "c2b1f0e4-91d7-4f0a..."
}`,
      response: `{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "expiresIn": 900,
  "refreshToken": "7e4a9c2d-0b6f-4e1a...",
  "tokenType": "Bearer"
}`,
      codeFile: 'JwtAuthFilter.java',
      code: `@Component
@RequiredArgsConstructor
public class JwtAuthFilter extends OncePerRequestFilter {

  private final JwtService jwt;

  @Override
  protected void doFilterInternal(HttpServletRequest req,
      HttpServletResponse res, FilterChain chain) throws IOException, ServletException {
    jwt.resolve(req)                       // Bearer token, if any
       .filter(jwt::isValid)
       .map(jwt::toAuthentication)
       .ifPresent(SecurityContextHolder.getContext()::setAuthentication);
    chain.doFilter(req, res);
  }
}`,
    },
    visual: 'auth',
    year: '20XX',
    placeholder: true,
  },
  {
    slug: 'database-driven-business-application',
    title: 'Database-Driven Business Application',
    category: 'Data & Persistence',
    summary:
      'A business application centred on a carefully normalised Oracle schema, efficient JPA mappings and SQL tuned for reporting-heavy workloads.',
    stack: ['Oracle', 'SQL', 'Hibernate', 'JPA', 'MapStruct', 'Spring Boot'],
    challenges: [
      'Avoiding N+1 queries in deeply related entities',
      'Reporting queries that stay fast as data grows',
    ],
    architecture: [
      'Explicit fetch strategies and entity graphs',
      'Projections for read-heavy endpoints',
      'Indexed, reviewed SQL for reporting views',
    ],
    problem:
      'Business apps live and die by their data layer. Poor mappings and unreviewed queries turn simple screens into slow, expensive database round-trips.',
    solution:
      'A data layer designed deliberately: a clean schema, intentional fetch plans and dedicated read models for reporting.',
    approach: [
      'Design the schema and indexes alongside the API',
      'Profile generated SQL during development',
      'Separate write models from read projections',
    ],
    outcomes: [],
    links: {},
    dev: {
      method: 'GET',
      path: '/api/v1/reports/sales?month=2025-06',
      status: '200 OK',
      response: `[
  { "region": "Kozhikode", "orders": 412, "revenue": 1840500.00 },
  { "region": "Kochi", "orders": 389, "revenue": 1712250.00 },
  { "region": "Thrissur", "orders": 301, "revenue": 1290400.00 }
]`,
      codeFile: 'SalesReportRepository.java',
      code: `public interface SalesReportRepository extends JpaRepository<Order, Long> {

  // Read model: one query, no entities loaded, no N+1
  @Query("""
      select o.region as region, count(o) as orders, sum(o.total) as revenue
      from Order o
      where o.placedAt >= :from and o.placedAt < :to
      group by o.region
      order by revenue desc""")
  List<RegionSales> salesByRegion(Instant from, Instant to);
}`,
    },
    visual: 'database',
    year: '20XX',
    placeholder: true,
  },
  {
    slug: 'full-stack-web-application',
    title: 'Full-Stack Web Application',
    category: 'Full Stack',
    summary:
      'An end-to-end product with a Next.js frontend and a Spring Boot API, featuring authentication, real-time-feeling UI and containerised deployment.',
    stack: ['Next.js', 'React', 'TypeScript', 'Spring Boot', 'Docker', 'Tailwind CSS'],
    challenges: [
      'Sharing a consistent type contract between frontend and API',
      'Fast perceived performance on slow networks',
    ],
    architecture: [
      'Next.js App Router with server components',
      'Spring Boot REST API secured with JWT',
      'Docker Compose for local parity',
    ],
    problem:
      'Many full-stack projects treat the frontend and backend as separate worlds, leading to mismatched contracts and a disjointed user experience.',
    solution:
      'One product designed across the stack, with a typed API contract, optimistic UI patterns and a reproducible container setup.',
    approach: [
      'Start from user flows, then derive API endpoints',
      'Generate client types from the OpenAPI spec',
      'Ship small vertical slices end to end',
    ],
    outcomes: [],
    links: {},
    dev: {
      method: 'PATCH',
      path: '/api/v1/tasks/128',
      status: '200 OK',
      request: `{
  "status": "DONE"
}`,
      response: `{
  "id": 128,
  "title": "Ship the onboarding flow",
  "status": "DONE",
  "updatedAt": "2025-06-14T10:32:08Z"
}`,
      codeFile: 'useUpdateTask.ts',
      code: `// Optimistic update: the UI changes first, the API confirms after
export function useUpdateTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (t: TaskPatch) => api.patch<Task>(\`/tasks/\${t.id}\`, t),
    onMutate: async (t) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] })
      const previous = queryClient.getQueryData<Task[]>(['tasks'])
      queryClient.setQueryData<Task[]>(['tasks'], (all) => all?.map((x) => (x.id === t.id ? { ...x, ...t } : x)))
      return { previous }
    },
    onError: (_e, _t, ctx) => queryClient.setQueryData(['tasks'], ctx?.previous),
  })
}`,
    },
    visual: 'fullstack',
    year: '20XX',
    placeholder: true,
  },
]

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug)
}
