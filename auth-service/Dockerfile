FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY . .
RUN dotnet restore src/GlobalTrade.Auth.Api/GlobalTrade.Auth.Api.csproj
RUN dotnet publish src/GlobalTrade.Auth.Api/GlobalTrade.Auth.Api.csproj -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
EXPOSE 5006
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "GlobalTrade.Auth.Api.dll"]
