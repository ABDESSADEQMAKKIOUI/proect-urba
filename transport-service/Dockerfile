FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY . .
RUN dotnet restore src/GlobalTrade.Transport.Api/GlobalTrade.Transport.Api.csproj
RUN dotnet publish src/GlobalTrade.Transport.Api/GlobalTrade.Transport.Api.csproj -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
EXPOSE 5004
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "GlobalTrade.Transport.Api.dll"]
