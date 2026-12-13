using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Vaultz.Application.Common.Interfaces;
using Vaultz.Application.Features.System.GetSystemStatus;
using Vaultz.Domain.Common;
using Vaultz.Infrastructure.Persistence;
using Vaultz.IntegrationTests.Fakes;

namespace Vaultz.IntegrationTests.Api;

public sealed class HealthAndPipelineIntegrationTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly WebApplicationFactory<Program> _factory;

    public HealthAndPipelineIntegrationTests(WebApplicationFactory<Program> factory)
    {
        _factory = factory.WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment("Development");
            builder.ConfigureAppConfiguration((_, config) =>
            {
                config.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["Resend:Enabled"] = "false",
                    ["Resend:ApiKey"] = "",
                });
            });
            builder.ConfigureServices(services =>
            {
                services.RemoveAll<IEmailService>();
                services.AddSingleton<IEmailService, FakeEmailService>();
            });
        });
    }

    [Fact]
    public async Task GetHealth_ReturnsHealthyPlainText()
    {
        using var client = _factory.CreateClient();

        var response = await client.GetAsync("/health");
        var content = await response.Content.ReadAsStringAsync();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("Healthy", content);
    }

    [Fact]
    public async Task GetApiV1Health_ReturnsSystemStatusContract()
    {
        using var client = _factory.CreateClient();

        var response = await client.GetAsync("/api/v1/health");
        var payload = await response.Content.ReadFromJsonAsync<SystemStatusResponse>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal("Vaultz.Api", payload.Service);
        Assert.Equal("Healthy", payload.Status);
        Assert.Equal("0.1.0", payload.Version);
        Assert.Equal("Development", payload.Environment);
        Assert.Equal("Configured", payload.DatabaseStatus);
    }

    [Fact]
    public async Task GetOpenApiDocument_InDevelopment_ReturnsValidSpecification()
    {
        using var client = _factory.CreateClient();

        var response = await client.GetAsync("/openapi/v1.json");
        var body = await response.Content.ReadAsStringAsync();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Contains("/api/v1/health", body);
    }

    [Fact]
    public void CleanArchitecture_DependencyDirection_IsEnforced()
    {
        var domainAssembly = typeof(DomainException).Assembly;
        var applicationAssembly = typeof(GetSystemStatusQuery).Assembly;
        var infrastructureAssembly = typeof(VaultzDbContext).Assembly;

        var domainReferences = domainAssembly.GetReferencedAssemblies().Select(a => a.Name).ToList();
        var applicationReferences = applicationAssembly.GetReferencedAssemblies().Select(a => a.Name).ToList();

        Assert.DoesNotContain(domainReferences, name => name != null && name.StartsWith("Vaultz.", StringComparison.Ordinal));
        Assert.DoesNotContain(domainReferences, name => name != null && name.Contains("EntityFrameworkCore", StringComparison.Ordinal));
        Assert.DoesNotContain(domainReferences, name => name != null && name.Contains("AspNetCore", StringComparison.Ordinal));

        Assert.DoesNotContain("Vaultz.Infrastructure", applicationReferences);
        Assert.DoesNotContain("Vaultz.Api", applicationReferences);
        Assert.Contains("Vaultz.Domain", infrastructureAssembly.GetReferencedAssemblies().Select(a => a.Name));
        Assert.Contains("Vaultz.Application", infrastructureAssembly.GetReferencedAssemblies().Select(a => a.Name));
    }

    [Fact]
    public async Task GetApiV1Health_ReturnsStandardSecurityHeaders_WithoutHstsInDevelopment()
    {
        using var client = _factory.CreateClient();

        var response = await client.GetAsync("/api/v1/health");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("nosniff", Assert.Single(response.Headers.GetValues("X-Content-Type-Options")));
        Assert.Equal("DENY", Assert.Single(response.Headers.GetValues("X-Frame-Options")));
        Assert.Equal("no-referrer", Assert.Single(response.Headers.GetValues("Referrer-Policy")));
        Assert.Equal(
            "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
            Assert.Single(response.Headers.GetValues("Content-Security-Policy")));
        Assert.Equal(
            "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()",
            Assert.Single(response.Headers.GetValues("Permissions-Policy")));
        Assert.Equal("same-origin", Assert.Single(response.Headers.GetValues("Cross-Origin-Opener-Policy")));
        Assert.Equal("none", Assert.Single(response.Headers.GetValues("X-Permitted-Cross-Domain-Policies")));

        Assert.True(response.Headers.CacheControl?.NoStore);
        Assert.Contains(response.Headers.Pragma, p => string.Equals(p.Name, "no-cache", StringComparison.OrdinalIgnoreCase));

        Assert.False(response.Headers.Contains("Server"));
        Assert.False(response.Headers.Contains("X-Powered-By"));
        Assert.False(response.Headers.Contains("Strict-Transport-Security"));
    }

    [Fact]
    public async Task UnauthorizedApiRequest_StillIncludesSecurityHeaders()
    {
        using var client = _factory.CreateClient();

        var response = await client.GetAsync("/api/v1/accounts");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        Assert.Equal("nosniff", Assert.Single(response.Headers.GetValues("X-Content-Type-Options")));
        Assert.Equal("DENY", Assert.Single(response.Headers.GetValues("X-Frame-Options")));
        Assert.True(response.Headers.Contains("Content-Security-Policy"));
        Assert.True(response.Headers.CacheControl?.NoStore);
    }

    [Fact]
    public async Task NonDevelopmentHttpsRequest_EmitsStrictTransportSecurityHeader()
    {
        var dbName = Guid.NewGuid().ToString();
        using var factory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment("Testing");
            builder.ConfigureAppConfiguration((_, config) =>
            {
                config.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["Resend:Enabled"] = "false",
                    ["Resend:ApiKey"] = "",
                });
            });
            builder.ConfigureServices(services =>
            {
                services.RemoveAll<DbContextOptions<VaultzDbContext>>();
                services.RemoveAll<IDbContextOptionsConfiguration<VaultzDbContext>>();
                services.AddDbContext<VaultzDbContext>(options =>
                {
                    options.UseInMemoryDatabase(dbName);
                });

                services.RemoveAll<IEmailService>();
                services.AddSingleton<IEmailService, FakeEmailService>();
            });
        });

        using var client = factory.CreateClient(new WebApplicationFactoryClientOptions
        {
            BaseAddress = new Uri("https://localhost"),
        });

        var response = await client.GetAsync("/api/v1/health");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            "max-age=31536000; includeSubDomains",
            Assert.Single(response.Headers.GetValues("Strict-Transport-Security")));
    }
}
