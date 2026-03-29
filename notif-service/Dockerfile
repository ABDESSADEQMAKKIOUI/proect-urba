FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
# Build context is the root globaltrade-connect/ folder
COPY contracts/nupkg /contracts/nupkg
COPY notif-service/nuget.config ./nuget.config
COPY notif-service/ ./notif-service/
RUN dotnet restore notif-service/src/GlobalTrade.Notif.Api/GlobalTrade.Notif.Api.csproj \
    --configfile nuget.config
RUN dotnet publish notif-service/src/GlobalTrade.Notif.Api/GlobalTrade.Notif.Api.csproj \
    -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
EXPOSE 5005
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "GlobalTrade.Notif.Api.dll"]
