FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
# Build context is the root globaltrade-connect/ folder
COPY contracts/nupkg /contracts/nupkg
COPY document-service/nuget.config ./nuget.config
COPY document-service/ ./document-service/
RUN dotnet restore document-service/src/GlobalTrade.Document.Api/GlobalTrade.Document.Api.csproj \
    --configfile nuget.config
RUN dotnet publish document-service/src/GlobalTrade.Document.Api/GlobalTrade.Document.Api.csproj \
    -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
EXPOSE 5003
VOLUME ["/app/documents"]
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "GlobalTrade.Document.Api.dll"]
