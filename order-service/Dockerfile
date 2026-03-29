FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
# Build context is the root globaltrade-connect/ folder
COPY contracts/nupkg /contracts/nupkg
COPY order-service/nuget.config ./nuget.config
COPY order-service/ ./order-service/
RUN dotnet restore order-service/src/GlobalTrade.Order.Api/GlobalTrade.Order.Api.csproj \
    --configfile nuget.config
RUN dotnet publish order-service/src/GlobalTrade.Order.Api/GlobalTrade.Order.Api.csproj \
    -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
EXPOSE 5001
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "GlobalTrade.Order.Api.dll"]
